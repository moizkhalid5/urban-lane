"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { mergeGuestCartIntoUser } from "@/lib/cart-merge";
import { mergeGuestWishlistIntoUser } from "@/lib/wishlist";
import { rateLimit, clientKey, clientIp } from "@/lib/rate-limit";
import { loginBlocked } from "@/lib/auth/login-limit";
import { verifyPassword } from "@/lib/auth/password";

export type LoginResult = { ok: boolean; message: string };

export async function loginUser(_prev: LoginResult, formData: FormData): Promise<LoginResult> {
  const limit = rateLimit(await clientKey("login"), 8, 5 * 60 * 1000);
  if (!limit.ok) {
    return { ok: false, message: "Too many attempts. Please wait a few minutes and try again." };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, message: "Enter your email and password." };
  const tooMany = { ok: false, message: "Too many attempts. Please wait 15 minutes and try again, or reset your password." };
  if (loginBlocked(await clientIp(), parsed.data.email)) return tooMany;

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      if (loginBlocked(await clientIp(), parsed.data.email)) return tooMany;
      // "Verify your email first" only when the password was right, so strangers can't use this to
      // find out which emails have an account.
      const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
      if (user && !user.emailVerified && user.passwordHash && (await verifyPassword(parsed.data.password, user.passwordHash))) {
        return { ok: false, message: "Please verify your email address before logging in." };
      }
      return { ok: false, message: "Invalid email or password." };
    }
    throw err;
  }

  // Successful login — merge any guest cart and wishlist into the user's account.
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user) {
    await mergeGuestCartIntoUser(user.id);
    await mergeGuestWishlistIntoUser(user.id);
  }

  return { ok: true, message: "Logged in." };
}

export async function logoutUser() {
  await signOut({ redirectTo: "/" });
}
