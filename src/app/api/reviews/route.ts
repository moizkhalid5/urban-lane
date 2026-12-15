import { NextResponse } from "next/server";
import { clientKey, maybePrune, rateLimit } from "@/lib/rate-limit";
import { MAX_REVIEW_PHOTOS } from "@/lib/reviews/photo-limits";
import { submitCustomerReview } from "@/lib/reviews/submit";

/**
 * POST /api/reviews: the product page's "Write a review" form, sent as multipart form data so photos can
 * come with it (a server action only takes 1 MB). Same checks as before, plus: only from this site's own
 * pages, and at most 6 reviews an hour from one address.
 */
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ ok: false, message: "Please send your review from the product page." }, { status: 403 });
  }

  maybePrune();
  if (!rateLimit(await clientKey("review"), 6, 60 * 60 * 1000).ok) {
    return NextResponse.json({ ok: false, message: "Too many reviews from this connection. Please try again later." }, { status: 429 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, message: "Your review didn't arrive. Please try again." }, { status: 400 });
  }
  const text = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" ? v : undefined;
  };
  const photos = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (photos.length > MAX_REVIEW_PHOTOS) {
    return NextResponse.json({ ok: false, message: `Please add up to ${MAX_REVIEW_PHOTOS} photos.` }, { status: 400 });
  }

  try {
    const res = await submitCustomerReview(
      {
        productId: text("productId"),
        rating: text("rating"),
        authorName: text("authorName"),
        authorCity: text("authorCity"),
        email: text("email"),
        title: text("title"),
        body: text("body"),
        website: text("website"),
      },
      photos,
    );
    return NextResponse.json(res, { status: res.ok ? 200 : 400 });
  } catch (err) {
    console.error("[reviews] Saving a customer review failed.", err);
    return NextResponse.json({ ok: false, message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
