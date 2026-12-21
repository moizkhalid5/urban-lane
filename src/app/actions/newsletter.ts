"use server";

import { prisma } from "@/lib/prisma";
import { newsletterSchema } from "@/lib/validation";
import { sendEmail } from "@/lib/email";
import { newsletterWelcomeTemplate } from "@/lib/email/templates";
import { passedHumanCheck, HUMAN_CHECK_FAILED } from "@/lib/bot-check";
import { isDisposableEmail } from "@/lib/disposable-email";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export type ActionState = { ok: boolean; message: string };

/** Subscribe an email to the newsletter; sends a confirmation/welcome email. */
export async function subscribeNewsletter(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!passedHumanCheck(formData)) return { ok: false, message: HUMAN_CHECK_FAILED };
  if (!rateLimit(await clientKey("newsletter"), 5, 60 * 60 * 1000).ok) {
    return { ok: false, message: "Too many attempts. Please try again later." };
  }
  const parsed = newsletterSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { ok: false, message: "Please enter a valid email address." };
  }
  const { email } = parsed.data;
  if (isDisposableEmail(email)) return { ok: false, message: "Please use your regular email address." };

  const thanks = { ok: true, message: "Thank you for subscribing! Check your inbox for a welcome email." };
  const before = await prisma.newsletterSubscriber.findUnique({ where: { email }, select: { isActive: true } });
  if (before?.isActive) return thanks; // already on the list: no second welcome email

  await prisma.newsletterSubscriber.upsert({
    where: { email },
    update: { isActive: true },
    create: { email },
  });

  // One welcome email per address per day, so the form can't be used to flood someone's inbox.
  if (rateLimit(`newsletter-email:${email}`, 1, 24 * 60 * 60 * 1000).ok) {
    const tpl = newsletterWelcomeTemplate();
    await sendEmail({ to: email, ...tpl, from: "marketing" });
  }

  return thanks;
}
