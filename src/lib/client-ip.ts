/**
 * The visitor's IP address, read the way Hostinger's CDN (hcdn) documents for Node.js apps.
 *
 * The CDN puts the address that connected to it in X-Real-IP and appends it as the LAST entry of
 * X-Forwarded-For. Anything before that last entry was sent by the visitor's own software and can be
 * made up, so reading the first entry (as this site did before) let a bot pretend to be a new visitor
 * on every request and walk straight past every rate limit.
 *
 * No `server-only` import: the edge middleware uses this too.
 */
export function clientIpFrom(h: Pick<Headers, "get">): string {
  const real = h.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded.split(",").map((p) => p.trim()).filter(Boolean);
    const last = parts[parts.length - 1];
    if (last) return last;
  }
  return "local";
}
