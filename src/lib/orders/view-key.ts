import "server-only";
import { createHmac, timingSafeEqual } from "crypto";

/**
 * Secret part of a guest's order-page link (/checkout/success/<order>?k=<key>). Without it, anyone could
 * read other customers' orders (email address, items) by trying order numbers one after another.
 */
export function orderViewKey(orderNumber: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`order-view:${orderNumber}`).digest("base64url").slice(0, 24);
}

export function isOrderViewKey(orderNumber: string, key: string | undefined | null): boolean {
  if (!key || key.length !== 24) return false;
  const a = Buffer.from(orderViewKey(orderNumber));
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** The order page link for a guest (customers with an account use /account/orders/<order>). */
export function guestOrderPath(orderNumber: string): string {
  return `/checkout/success/${orderNumber}?k=${orderViewKey(orderNumber)}`;
}
