import "server-only";
import { headers } from "next/headers";

import { clientIpFrom } from "@/lib/client-ip";

/**
 * Lightweight in-memory rate limiter (fixed window). Suitable for a single
 * instance; for multi-instance deployments, back this with Redis/Upstash and
 * keep the same `rateLimit()` signature so call sites don't change.
 */
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterMs: number } {
  maybePrune();
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterMs: 0 };
  }
  if (bucket.count >= limit) {
    return { ok: false, retryAfterMs: bucket.resetAt - now };
  }
  bucket.count += 1;
  return { ok: true, retryAfterMs: bucket.resetAt - now };
}

/** True while `key` has used up `limit` in its current window (does not count an attempt). */
export function isLimited(key: string, limit: number): boolean {
  const bucket = buckets.get(key);
  return !!bucket && bucket.resetAt > Date.now() && bucket.count >= limit;
}

/** Count one attempt against `key` without checking it (e.g. count only failed logins). */
export function countAttempt(key: string, windowMs: number): void {
  maybePrune();
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) buckets.set(key, { count: 1, resetAt: now + windowMs });
  else bucket.count += 1;
}

/** The visitor's IP for this request (see lib/client-ip for why this isn't simply X-Forwarded-For[0]). */
export async function clientIp(): Promise<string> {
  return clientIpFrom(await headers());
}

/** Rate-limit key for this visitor in `scope`. */
export async function clientKey(scope: string): Promise<string> {
  return `${scope}:${await clientIp()}`;
}

// Periodically prune expired buckets to bound memory.
const PRUNE_INTERVAL = 10 * 60 * 1000;
let lastPrune = Date.now();
export function maybePrune() {
  const now = Date.now();
  if (now - lastPrune < PRUNE_INTERVAL) return;
  lastPrune = now;
  for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
}
