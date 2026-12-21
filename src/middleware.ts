import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

import { clientIpFrom } from "@/lib/client-ip";

/**
 * Edge middleware, the first thing every page request meets:
 *
 * 1. Turns away hacking tools and vulnerability scans. Scanners try thousands of addresses for software
 *    this shop doesn't run (WordPress, PHP, leaked .env / .git files…). They get an instant empty 404
 *    instead of a full page render, so they cost the server nothing and learn nothing.
 * 2. Flood guard: one visitor address may make at most FLOOD_LIMIT page/data requests a minute (search
 *    engines and link-preview bots get more). A person browsing never comes close; a bot hammering the
 *    site gets "429 Too Many Requests", which search engines read as "slow down", not as an error.
 *    Search engines, social previews and AI assistants are never blocked; robots.txt still decides
 *    what they read.
 * 3. Protects /admin (ADMIN or STAFF) and /account (any user). Authorization is also enforced server-side
 *    in each route/server action; this is the first gate so unauthorized users never reach those pages.
 */

const SCANNER_PATH = new RegExp(
  [
    // software this site doesn't run
    String.raw`^/(wp-admin|wp-login|wp-content|wp-includes|wp-json|wordpress|xmlrpc|phpmyadmin|pma|myadmin|mysql|cgi-bin|vendor/phpunit|boaform|hnap1|actuator|server-status|solr|jenkins|telescope|owa|ecp|autodiscover|remote/login)(/|\b)`,
    // server-side script and secret/backup file types
    String.raw`\.(php\d?|phtml|aspx?|ashx|jsp|jspa|cgi|pl|env|ini|conf|cfg|bak|backup|old|orig|swp|save|sql|sqlite|db|mdb|log|sh|bash|ya?ml|toml|pem|key|crt|ds_store|htaccess|htpasswd)(/|$)`,
    // hidden files and folders (/.env, /.git/config…), except the standard /.well-known/
    String.raw`^/\.(?!well-known/)`,
    // path-traversal and injection probes
    String.raw`(\.\./|%2e%2e|%00|\$\{jndi|<script)`,
  ].join("|"),
  "i",
);

const ATTACK_TOOL = /(sqlmap|nikto|nmap|masscan|zgrab|nuclei|wpscan|acunetix|netsparker|dirbuster|gobuster|feroxbuster|ffuf|wfuzz|hydra|havij|commix|w3af|openvas|nessus|jaeles|joomscan|whatweb|arachni|skipfish|zmeu|morfeus|\$\{jndi)/i;

// Crawlers that help the shop be found and shared. They are never blocked, only allowed a higher rate.
// (A bad bot can pretend to be one, but then it is still held to the higher limit.)
const GOOD_BOT = /(googlebot|google-inspectiontool|googleother|adsbot-google|mediapartners-google|storebot-google|bingbot|bingpreview|duckduckbot|yandex|baiduspider|applebot|facebookexternalhit|facebookcatalog|meta-externalagent|meta-externalfetcher|twitterbot|linkedinbot|whatsapp|telegrambot|slackbot|discordbot|pinterest|gptbot|oai-searchbot|chatgpt-user|claudebot|claude-user|claude-searchbot|perplexitybot|perplexity-user|amazonbot|ccbot)/i;

const FLOOD_WINDOW_MS = 60_000;
const FLOOD_LIMIT = 300;
const FLOOD_LIMIT_GOOD_BOT = 1200;
// Next.js fetches every link that scrolls into view ahead of time ("prefetch"), so one shopper scrolling a
// long collection can make hundreds of these a minute. They are counted separately, with more room.
const FLOOD_LIMIT_PREFETCH = 1500;

const hits = new Map<string, { n: number; resetAt: number }>();
let lastPrune = Date.now();

/** Seconds to wait when `key` is over `limit` this minute, else 0 (and counts the request). */
function flooded(key: string, limit: number): number {
  const now = Date.now();
  if (now - lastPrune > 5 * 60_000 || hits.size > 50_000) {
    lastPrune = now;
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  }
  const bucket = hits.get(key);
  if (!bucket || bucket.resetAt <= now) {
    hits.set(key, { n: 1, resetAt: now + FLOOD_WINDOW_MS });
    return 0;
  }
  bucket.n += 1;
  return bucket.n > limit ? Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) : 0;
}

function decodedPath(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ua = req.headers.get("user-agent") ?? "";

  if (SCANNER_PATH.test(pathname) || SCANNER_PATH.test(decodedPath(pathname)) || ATTACK_TOOL.test(ua)) {
    return new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const goodBot = GOOD_BOT.test(ua);
  const ip = clientIpFrom(req.headers);
  if (ip !== "local") {
    const prefetch = req.headers.has("next-router-prefetch") || req.headers.get("purpose") === "prefetch";
    const wait = prefetch
      ? flooded(`prefetch:${ip}`, FLOOD_LIMIT_PREFETCH)
      : flooded(`${goodBot ? "bot" : "ip"}:${ip}`, goodBot ? FLOOD_LIMIT_GOOD_BOT : FLOOD_LIMIT);
    if (wait > 0) {
      return new NextResponse("Too many requests. Please wait a minute and try again.", {
        status: 429,
        headers: { "Retry-After": String(wait), "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
      });
    }
  }

  if (!pathname.startsWith("/admin") && !pathname.startsWith("/account")) return NextResponse.next();

  // Cookie name + salt depend on whether the session was issued over HTTPS, NOT NODE_ENV:
  // `next start` runs with NODE_ENV=production even on http://localhost. Behind a host's
  // HTTPS proxy (Hostinger) the app itself may see plain http, so trust the cookie that exists.
  const secureCookie =
    req.cookies.has("__Secure-authjs.session-token") ||
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";
  const cookieName = secureCookie ? "__Secure-authjs.session-token" : "authjs.session-token";
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
    secureCookie,
    salt: cookieName,
  });

  if (pathname.startsWith("/admin")) {
    if (!token) {
      const url = new URL("/login", req.url);
      url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }
    if (token.role !== "ADMIN" && token.role !== "STAFF") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  if (pathname.startsWith("/account")) {
    if (!token) {
      const url = new URL("/login", req.url);
      url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  // Everything except build files, optimised images and the static picture/video folders (those are
  // served from the CDN cache and never run page code).
  matcher: ["/((?!_next/static|_next/image|images/|uploads/products/|videos/|favicon.ico|icon.png|apple-icon.png).*)"],
};
