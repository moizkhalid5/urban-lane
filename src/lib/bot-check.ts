import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";

/**
 * Invisible "are you a person?" check for public forms (sign-up, newsletter, contact, refund).
 * Nothing to click and no third-party service. Three layers, all checked on the server:
 *
 * 1. Trap field: an input people never see (moved off screen, skipped by Tab). Form-filling bots
 *    fill every field they find; any value there means a bot.
 * 2. Signed challenge + small proof of work: the browser asks the server for a signed puzzle when
 *    the form appears and solves it in the background (≈65,000 SHA-256 tries, a fraction of a second
 *    on a phone). Scripts that just POST the form, without running the page, have no answer. Each
 *    puzzle works a few times only, so a bot can't solve one and reuse it all day.
 * 3. Minimum time: the puzzle is stamped when it is issued; a form sent sooner than a person could
 *    type it is refused.
 *
 * The rate limits in each action stay in place on top of this.
 */

/** Names of the hidden form fields (also used by components/forms/HumanCheck). */
export const HUMAN_FIELDS = { token: "hc_token", nonce: "hc_nonce", trap: "hc_website" } as const;

const DIFFICULTY_BITS = 16;
const MIN_AGE_MS = 1500;
const MAX_AGE_MS = 3 * 60 * 60 * 1000;
const MAX_USES = 5;

function key(): Buffer {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update("urbanlane-bot-check-v1").digest();
}

function sign(body: string): string {
  return createHmac("sha256", key()).update(body).digest("hex");
}

/** A new signed puzzle: "salt.issuedAt.bits.signature". */
export function issueChallenge(): string {
  const body = `${randomBytes(12).toString("hex")}.${Date.now()}.${DIFFICULTY_BITS}`;
  return `${body}.${sign(body)}`;
}

function leadingZeroBits(buf: Buffer): number {
  let bits = 0;
  for (const byte of buf) {
    if (byte === 0) {
      bits += 8;
      continue;
    }
    return bits + Math.clz32(byte) - 24;
  }
  return bits;
}

// How many times each puzzle has been used (salt → uses), forgotten once the puzzle has expired.
const uses = new Map<string, { n: number; expires: number }>();
function prune(now: number) {
  if (uses.size < 5000) return;
  for (const [k, v] of uses) if (v.expires <= now) uses.delete(k);
}

type Getter = { get(name: string): unknown };

/** True when the submitted form passed all three checks. */
export function passedHumanCheck(form: Getter): boolean {
  const trap = form.get(HUMAN_FIELDS.trap);
  if (typeof trap === "string" && trap.trim() !== "") return false;

  const token = String(form.get(HUMAN_FIELDS.token) ?? "");
  const nonce = String(form.get(HUMAN_FIELDS.nonce) ?? "");
  if (!/^\d{1,12}$/.test(nonce)) return false;

  const parts = token.split(".");
  if (parts.length !== 4) return false;
  const [salt, issuedRaw, bitsRaw, sig] = parts;
  if (!/^[0-9a-f]{24}$/.test(salt) || !/^\d{13}$/.test(issuedRaw) || !/^\d{1,2}$/.test(bitsRaw) || !/^[0-9a-f]{64}$/.test(sig)) {
    return false;
  }
  const expected = Buffer.from(sign(`${salt}.${issuedRaw}.${bitsRaw}`), "hex");
  if (!timingSafeEqual(expected, Buffer.from(sig, "hex"))) return false;

  const bits = Number(bitsRaw);
  if (bits < DIFFICULTY_BITS) return false;
  const now = Date.now();
  const age = now - Number(issuedRaw);
  if (age < MIN_AGE_MS || age > MAX_AGE_MS) return false;

  const hash = createHash("sha256").update(`${salt}:${nonce}`).digest();
  if (leadingZeroBits(hash) < bits) return false;

  prune(now);
  const used = uses.get(salt);
  if (used && used.n >= MAX_USES) return false;
  uses.set(salt, { n: (used?.n ?? 0) + 1, expires: Number(issuedRaw) + MAX_AGE_MS });
  return true;
}

/** The message shown when the check fails (a person only sees it if they were very quick or the page was open for hours). */
export const HUMAN_CHECK_FAILED = "Sorry, we couldn't send that. Please wait a few seconds and try again.";
