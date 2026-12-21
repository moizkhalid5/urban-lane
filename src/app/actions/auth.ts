"use server";

import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import {
  createToken,
  consumeToken,
  TOKEN_EMAIL_VERIFY,
  TOKEN_PASSWORD_RESET,
} from "@/lib/auth/tokens";
import { registerSchema, forgotPasswordSchema, resetPasswordSchema } from "@/lib/validation";
import { sendEmail } from "@/lib/email";
import { verifyEmailTemplate, passwordResetTemplate, accountExistsTemplate } from "@/lib/email/templates";
import { rateLimit, clientKey } from "@/lib/rate-limit";
import { passedHumanCheck, HUMAN_CHECK_FAILED } from "@/lib/bot-check";
import { isDisposableEmail } from "@/lib/disposable-email";

import { APP_URL } from "@/lib/site";

export type FormResult = { ok: boolean; message: string };

const HOUR = 60 * 60 * 1000;
const SIGNED_UP = "Account created! Check your email to verify your address before logging in.";

export async function registerUser(_prev: FormResult, formData: FormData): Promise<FormResult> {
  if (!passedHumanCheck(formData)) return { ok: false, message: HUMAN_CHECK_FAILED };
  const limit = rateLimit(await clientKey("register"), 5, 15 * 60 * 1000);
  if (!limit.ok) return { ok: false, message: "Too many attempts. Please try again later." };
  // Site-wide ceiling: far above real sign-ups, so a bot farm on many addresses can't flood the database
  // and send thousands of verification emails (which would get the shop's email marked as spam).
  if (!rateLimit("register:all", 60, HOUR).ok) {
    return { ok: false, message: "We're getting a lot of sign-ups right now. Please try again in a little while." };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    acceptsMarketing: formData.get("acceptsMarketing") === "on",
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Please check your details." };
  }
  const { name, email, password, acceptsMarketing } = parsed.data;
  if (isDisposableEmail(email)) {
    return { ok: false, message: "Please use your regular email address (temporary inboxes can't receive order updates)." };
  }
  // One sign-up email per address per hour, so the form can't be used to flood someone's inbox.
  if (!rateLimit(`register-email:${email}`, 1, HOUR).ok) return { ok: true, message: SIGNED_UP };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    // Same answer as a new sign-up, so the form can't be used to find out who shops here; the owner of
    // the address gets an email telling them they already have an account.
    await sendEmail({ to: email, ...accountExistsTemplate(existing.name ?? "") });
    return { ok: true, message: SIGNED_UP };
  }

  const user = await prisma.user.create({
    data: {
      email,
      name,
      passwordHash: await hashPassword(password),
      role: "CUSTOMER",
      profile: { create: { acceptsMarketing } },
    },
  });

  const token = await createToken(user.id, TOKEN_EMAIL_VERIFY, 60 * 24);
  const url = `${APP_URL}/verify-email?token=${token}`;
  await sendEmail({ to: email, ...verifyEmailTemplate(name, url) });

  return { ok: true, message: SIGNED_UP };
}

export async function resendVerification(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const email = String(formData.get("email") || "").toLowerCase().trim();
  const done = { ok: true, message: "If that account exists and is unverified, a new verification email has been sent." };
  if (!rateLimit(await clientKey("resend-verify"), 5, 15 * 60 * 1000).ok) {
    return { ok: false, message: "Too many requests. Please try again later." };
  }
  if (!email || !rateLimit(`resend-verify-email:${email}`, 3, HOUR).ok) return done;
  const user = await prisma.user.findUnique({ where: { email } });
  if (user && !user.emailVerified) {
    const token = await createToken(user.id, TOKEN_EMAIL_VERIFY, 60 * 24);
    await sendEmail({ to: email, ...verifyEmailTemplate(user.name ?? "", `${APP_URL}/verify-email?token=${token}`) });
  }
  return done;
}

export async function forgotPassword(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const limit = rateLimit(await clientKey("forgot"), 5, 15 * 60 * 1000);
  if (!limit.ok) return { ok: false, message: "Too many requests. Please try again later." };

  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { ok: false, message: "Enter a valid email address." };

  // At most 3 reset emails per address per hour (stops inbox flooding); the answer below stays the same.
  const user = rateLimit(`forgot-email:${parsed.data.email}`, 3, HOUR).ok
    ? await prisma.user.findUnique({ where: { email: parsed.data.email } })
    : null;
  if (user) {
    const token = await createToken(user.id, TOKEN_PASSWORD_RESET, 60);
    const url = `${APP_URL}/reset-password?token=${token}`;
    await sendEmail({ to: user.email, ...passwordResetTemplate(user.name ?? "", url) });
  }
  // Always succeed to avoid leaking which emails are registered.
  return { ok: true, message: "If an account exists for that email, a reset link has been sent." };
}

export async function resetPassword(_prev: FormResult, formData: FormData): Promise<FormResult> {
  if (!rateLimit(await clientKey("reset"), 10, 15 * 60 * 1000).ok) {
    return { ok: false, message: "Too many attempts. Please try again later." };
  }
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid request." };
  }

  const userId = await consumeToken(parsed.data.token, TOKEN_PASSWORD_RESET);
  if (!userId) return { ok: false, message: "This reset link is invalid or has expired." };

  await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash: await hashPassword(parsed.data.password),
      // Proving email access also verifies the address.
      emailVerified: new Date(),
    },
  });

  return { ok: true, message: "Your password has been reset. You can now log in." };
}
