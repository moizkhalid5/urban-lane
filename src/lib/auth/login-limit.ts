import "server-only";

import { countAttempt, isLimited } from "@/lib/rate-limit";

/**
 * Failed-login limits, shared by the login form and Auth.js's own credentials endpoint.
 * Only failures count, so a person who types the right password is never held up by earlier visitors.
 * - per address: 20 failures in 15 minutes (a bot guessing passwords for many accounts)
 * - per email: 8 failures in 15 minutes (a bot guessing one account's password from many addresses)
 */
const WINDOW = 15 * 60 * 1000;
const PER_IP = 20;
const PER_EMAIL = 8;

const ipKey = (ip: string) => `login-fail-ip:${ip}`;
const emailKey = (email: string) => `login-fail-email:${email.toLowerCase()}`;

export function loginBlocked(ip: string, email: string): boolean {
  return isLimited(ipKey(ip), PER_IP) || isLimited(emailKey(email), PER_EMAIL);
}

export function recordFailedLogin(ip: string, email: string): void {
  countAttempt(ipKey(ip), WINDOW);
  countAttempt(emailKey(email), WINDOW);
}
