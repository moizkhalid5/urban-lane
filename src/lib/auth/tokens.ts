import "server-only";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

export const TOKEN_EMAIL_VERIFY = "EMAIL_VERIFY";
export const TOKEN_PASSWORD_RESET = "PASSWORD_RESET";

/** Create a single-use token of the given type, valid for `ttlMinutes`. */
export async function createToken(userId: string, type: string, ttlMinutes: number): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
  // Invalidate any prior unused tokens of the same type for this user.
  await prisma.token.deleteMany({ where: { userId, type, usedAt: null } });
  await prisma.token.create({ data: { userId, type, token, expiresAt } });
  return token;
}

/** Validate + consume a token. Returns the userId on success, or null. */
export async function consumeToken(token: string, type: string): Promise<string | null> {
  const now = new Date();
  // Mark it used in the same statement that checks it, so two requests at once can't both use one link.
  const claimed = await prisma.token.updateMany({
    where: { token, type, usedAt: null, expiresAt: { gt: now } },
    data: { usedAt: now },
  });
  if (claimed.count !== 1) return null;
  const record = await prisma.token.findUnique({ where: { token }, select: { userId: true } });
  return record?.userId ?? null;
}
