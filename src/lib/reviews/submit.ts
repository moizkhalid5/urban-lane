import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/guards";
import { ensureReviewTables, getReviewSettings } from "./db";
import { checkReviewPhotos, deleteReviewPhotoFiles, ReviewPhotoError, saveReviewPhotos } from "./photos";

export type SubmitReviewResult = { ok: boolean; message?: string };

const customerSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().trim().min(2, "Please enter your name.").max(60),
  authorCity: z.string().trim().max(60).optional().default(""),
  email: z.string().trim().email("Please enter a valid email.").max(191),
  rating: z.coerce.number().int().min(1, "Please choose a star rating.").max(5),
  title: z.string().trim().max(120).optional().default(""),
  body: z.string().trim().min(10, "Please write at least a few words.").max(2000),
  website: z.string().optional().default(""), // honeypot: left empty by people, filled by bots
});

/**
 * A review written on the product page, with up to MAX_REVIEW_PHOTOS photos. A review with photos always
 * waits for approval in Admin → Reviews (even with "publish immediately" on), because a photo can show anything.
 */
export async function submitCustomerReview(input: unknown, photos: File[] = []): Promise<SubmitReviewResult> {
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Please check the form." };
  const d = parsed.data;
  if (d.website) return { ok: true, message: "Thank you!" }; // bot: pretend it worked

  const photoProblem = checkReviewPhotos(photos);
  if (photoProblem) return { ok: false, message: photoProblem };

  const settings = await getReviewSettings();
  if (!settings.allowCustomerReviews) return { ok: false, message: "Reviews are closed at the moment." };

  await ensureReviewTables();
  const product = await prisma.product.findFirst({ where: { id: d.productId, status: "ACTIVE" }, select: { id: true, slug: true } });
  if (!product) return { ok: false, message: "Product not found." };

  const email = d.email.toLowerCase();
  const user = await getCurrentUser();
  const already = await prisma.review.count({
    where: { productId: product.id, OR: [{ email }, ...(user ? [{ userId: user.id }] : [])] },
  });
  if (already > 0) return { ok: false, message: "You've already reviewed this product. Thank you!" };

  // "Verified buyer" only when the signed-in account ordered this product. A typed email isn't proof: anyone
  // could type a real customer's email to get the badge. (Guests get it through their emailed review link.)
  const bought = user
    ? await prisma.orderItem.count({ where: { productId: product.id, order: { userId: user.id } } })
    : 0;

  let saved: Awaited<ReturnType<typeof saveReviewPhotos>> = [];
  try {
    saved = await saveReviewPhotos(photos);
  } catch (err) {
    if (err instanceof ReviewPhotoError) return { ok: false, message: err.message };
    throw err;
  }

  const live = settings.autoApprove && saved.length === 0;
  try {
    await prisma.review.create({
      data: {
        productId: product.id,
        authorName: d.authorName,
        authorCity: d.authorCity || null,
        email,
        userId: user?.id ?? null,
        rating: d.rating,
        title: d.title || null,
        body: d.body,
        source: "WEBSITE",
        status: live ? "APPROVED" : "PENDING",
        verifiedPurchase: bought > 0,
        ...(saved.length > 0 && { photos: { create: saved.map((p, position) => ({ ...p, position })) } }),
      },
    });
  } catch (err) {
    await deleteReviewPhotoFiles(saved.map((p) => p.url));
    throw err;
  }
  revalidatePath("/admin/reviews");
  revalidatePath("/");
  revalidatePath(`/products/${product.slug}`);
  return {
    ok: true,
    message: live
      ? "Thank you! Your review is now live."
      : saved.length > 0
        ? "Thank you! Your review and photos will appear once they have been checked."
        : "Thank you! Your review will appear once it has been checked.",
  };
}
