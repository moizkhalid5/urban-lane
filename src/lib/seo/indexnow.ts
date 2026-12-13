import "server-only";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { APP_URL } from "@/lib/site";

/**
 * IndexNow (indexnow.org): tells Bing, Yandex, Seznam and Naver straight away which pages are new or have
 * changed, instead of waiting for their crawlers to come round. Bing's index also feeds DuckDuckGo, Yahoo,
 * Copilot and ChatGPT search, so this is the quickest way into those answers too. (Google doesn't use
 * IndexNow; it reads the sitemap.)
 *
 * The key is public by design: search engines fetch it from the site root (public/<key>.txt) to confirm the
 * submission came from the site's owner.
 *
 * What gets sent: every page in the sitemap that changed since the last submission (all of them the first
 * time), shortly after the server starts and then every few hours, so admin edits reach Bing within hours.
 * Only the live shop submits: a localhost or plain-http address (a local copy) never does.
 */
export const INDEXNOW_KEY = "07f0a96d57778c7d4769742b43398543";

const ENDPOINT = "https://api.indexnow.org/indexnow";
const ACTION = "indexnow.submit";
/** IndexNow takes up to 10,000 addresses per request. */
const BATCH = 10_000;
const FIRST_RUN_DELAY_MS = 2 * 60_000;
const EVERY_MS = 6 * 60 * 60_000;

export function indexNowEnabled(): boolean {
  if (process.env.INDEXNOW === "off") return false;
  try {
    const u = new URL(APP_URL);
    return u.protocol === "https:" && !/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(u.hostname);
  } catch {
    return false;
  }
}

/** Sends addresses to IndexNow. Returns the HTTP status of the last request (200/202 = accepted). */
export async function submitToIndexNow(urls: string[]): Promise<number | null> {
  if (!indexNowEnabled() || urls.length === 0) return null;
  const host = new URL(APP_URL).host;
  let status: number | null = null;
  for (let i = 0; i < urls.length; i += BATCH) {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${APP_URL}/${INDEXNOW_KEY}.txt`, urlList: urls.slice(i, i + BATCH) }),
      signal: AbortSignal.timeout(30_000),
    });
    status = res.status;
    if (!res.ok) break;
  }
  return status;
}

/** Sitemap pages changed since the last accepted submission (all pages the first time). */
async function changedSince(since: Date | null): Promise<string[]> {
  const { default: sitemap } = await import("@/app/sitemap");
  const pages = await sitemap();
  return pages
    .filter((p) => !since || !p.lastModified || new Date(p.lastModified) > since)
    // Pages without a date (homepage, policies…) only go in the first submission; after that, only real changes.
    .filter((p) => !since || p.lastModified)
    .map((p) => p.url);
}

let running = false;

export async function submitChangedPages(): Promise<void> {
  if (!indexNowEnabled() || running) return;
  running = true;
  try {
    // The last accepted submission's start time (kept as its entityId), so edits made while it ran go next time.
    const last = await prisma.auditLog.findFirst({ where: { action: ACTION }, orderBy: { createdAt: "desc" }, select: { entityId: true, createdAt: true } });
    const since = last ? new Date(last.entityId && !Number.isNaN(Date.parse(last.entityId)) ? last.entityId : last.createdAt) : null;
    const startedAt = new Date();
    const urls = await changedSince(since);
    if (urls.length === 0) return;
    const status = await submitToIndexNow(urls);
    if (status === 200 || status === 202) {
      await logAudit(undefined, ACTION, "Sitemap", startedAt.toISOString(), { urls: urls.length, status });
      console.log(`[indexnow] Sent ${urls.length} changed page(s) (HTTP ${status}).`);
    } else {
      console.error(`[indexnow] Not accepted (HTTP ${status}); will try again later.`);
    }
  } catch (err) {
    console.error("[indexnow] Couldn't submit changed pages.", err);
  } finally {
    running = false;
  }
}

/** Called once at server start: first submission after a short delay, then every few hours. */
export function scheduleIndexNow(): void {
  if (!indexNowEnabled()) return;
  setTimeout(() => {
    void submitChangedPages();
    setInterval(() => void submitChangedPages(), EVERY_MS).unref?.();
  }, FIRST_RUN_DELAY_MS).unref?.();
}
