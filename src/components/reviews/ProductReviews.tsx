"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { MAX_REVIEW_PHOTOS, REVIEW_PHOTO_EDGE, REVIEW_PHOTO_TYPES } from "@/lib/reviews/photo-limits";
import type { ProductReviews as ProductReviewsData, PublicReview } from "@/lib/reviews/queries";
import { Star, Stars } from "./Stars";
import { SampleBadge, formatReviewDate } from "./ReviewBits";
import { ReviewPhotoViewer, photoAlt, photosOf } from "./ReviewPhotoViewer";

type Sort = "newest" | "highest" | "lowest";

/**
 * Product page review section: summary, star breakdown, customers' photos, review list with sorting, and
 * "Write a review" (with up to MAX_REVIEW_PHOTOS photos).
 */
export function ProductReviews({ productId, data }: { productId: string; data: ProductReviewsData }) {
  const [sort, setSort] = useState<Sort>("newest");
  const [shown, setShown] = useState(6);
  const [writing, setWriting] = useState(false);

  const sorted = useMemo(() => {
    const list = [...data.reviews];
    if (sort === "highest") list.sort((a, b) => b.rating - a.rating || b.reviewedAt.localeCompare(a.reviewedAt));
    else if (sort === "lowest") list.sort((a, b) => a.rating - b.rating || b.reviewedAt.localeCompare(a.reviewedAt));
    return list;
  }, [data.reviews, sort]);

  const total = data.summary.count;
  const photos = useMemo(() => photosOf(sorted), [sorted]);
  const [viewing, setViewing] = useState<number | null>(null);
  const openPhoto = (review: PublicReview, url: string) => {
    const i = photos.findIndex((p) => p.review.id === review.id && p.url === url);
    if (i >= 0) setViewing(i);
  };

  return (
    <section id="reviews" className="mt-20 scroll-mt-28 border-t border-line pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl font-medium">Customer reviews</h2>
        {data.allowCustomerReviews && !writing && (
          <button type="button" onClick={() => setWriting(true)} className="btn-secondary">
            Write a review
          </button>
        )}
      </div>

      {writing && <ReviewForm productId={productId} onClose={() => setWriting(false)} />}

      {total === 0 ? (
        <p className="mt-6 text-sm text-ink-muted">
          No reviews yet.{data.allowCustomerReviews && " Be the first to share what you think of this product."}
        </p>
      ) : (
        <>
          <div className="mt-8 grid gap-8 border-b border-line pb-10 md:grid-cols-[16rem_1fr] md:gap-12">
            <div className="text-center md:border-r md:border-line md:pr-12">
              <p className="text-5xl font-medium">
                {data.summary.average.toFixed(1)}
                <span className="ml-1 text-base font-normal text-ink-muted">out of 5</span>
              </p>
              <Stars value={data.summary.average} size={20} className="mt-3" />
              <p className="mt-2 text-sm text-ink-muted">
                ({total} {total === 1 ? "review" : "reviews"})
              </p>
            </div>
            <ul className="space-y-2.5 self-center">
              {data.distribution.map((n, i) => (
                <li key={i} className="flex items-center gap-3 text-xs text-ink-muted">
                  <span className="w-10 shrink-0">{5 - i} star</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-line-soft">
                    <span className="block h-full rounded-full bg-[#e8a93a]" style={{ width: `${total ? (n / total) * 100 : 0}%` }} />
                  </span>
                  <span className="w-8 shrink-0 text-right">{n}</span>
                </li>
              ))}
            </ul>
          </div>

          {photos.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-medium">Photos from customers</h3>
              <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {photos.map((p, i) => (
                  <li key={`${p.review.id}-${p.url}`} className="shrink-0">
                    <PhotoThumb url={p.url} alt={photoAlt(p.review)} size="h-20 w-20 md:h-24 md:w-24" onClick={() => setViewing(i)} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-muted">
              Showing {Math.min(shown, total)} of {total} {total === 1 ? "review" : "reviews"}
            </p>
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input w-auto py-1.5">
                <option value="newest">Newest</option>
                <option value="highest">Highest rating</option>
                <option value="lowest">Lowest rating</option>
              </select>
            </label>
          </div>

          <ul className="mt-4 divide-y divide-line">
            {sorted.slice(0, shown).map((r) => (
              <ReviewItem key={r.id} review={r} onPhoto={(url) => openPhoto(r, url)} />
            ))}
          </ul>
          {shown < total && (
            <div className="mt-6 text-center">
              <button type="button" onClick={() => setShown((s) => s + 6)} className="btn-secondary">
                Show more reviews
              </button>
            </div>
          )}
        </>
      )}

      {viewing != null && <ReviewPhotoViewer photos={photos} index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} />}
    </section>
  );
}

function PhotoThumb({ url, alt, size, onClick }: { url: string; alt: string; size: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={`${alt}: view larger`} className={`relative block overflow-hidden rounded bg-line-soft ring-1 ring-line ${size}`}>
      <Image src={url} alt={alt} fill sizes="96px" className="object-cover transition-transform duration-300 hover:scale-105" />
    </button>
  );
}

function ReviewItem({ review: r, onPhoto }: { review: PublicReview; onPhoto: (url: string) => void }) {
  return (
    <li className="py-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-line-soft text-sm font-medium uppercase text-ink-soft">
            {r.authorName.trim().charAt(0)}
          </span>
          <div>
            <p className="text-sm font-medium">
              {r.authorName}
              {r.authorCity && <span className="font-normal text-ink-muted">, {r.authorCity}</span>}
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              {r.verifiedPurchase && <span className="text-success">✓ Verified buyer</span>}
              {r.isSample && <SampleBadge />}
            </p>
          </div>
        </div>
        <p className="shrink-0 text-xs text-ink-muted">{formatReviewDate(r.reviewedAt)}</p>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <Stars value={r.rating} size={14} />
        {r.title && <p className="text-sm font-medium">{r.title}</p>}
      </div>
      {r.body && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{r.body}</p>}
      {r.photos.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {r.photos.map((p) => (
            <li key={p.url}>
              <PhotoThumb url={p.url} alt={photoAlt(r)} size="h-20 w-20" onClick={() => onPhoto(p.url)} />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

type Picked = { id: number; blob: Blob; preview: string };

/**
 * Shrinks a photo in the browser before it is sent (longest side REVIEW_PHOTO_EDGE, JPEG), so a 5 MB phone
 * photo goes up as about 300 KB, quickly even on mobile data. If the browser can't read it, the original is
 * sent and the server deals with it.
 */
async function shrinkPhoto(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, REVIEW_PHOTO_EDGE / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bmp.width * scale));
    canvas.height = Math.max(1, Math.round(bmp.height * scale));
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
    if (blob && blob.size < file.size) return blob;
  } catch {
    // fall through: send the original
  }
  return file;
}

function ReviewForm({ productId, onClose }: { productId: string; onClose: () => void }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [preparing, setPreparing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const previews = useRef<string[]>([]);

  // Free the photo previews when the form goes away
  useEffect(() => () => previews.current.forEach((u) => URL.revokeObjectURL(u)), []);

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_REVIEW_PHOTOS - picked.length;
    const list = [...files].slice(0, Math.max(0, room));
    setResult(files.length > room ? { ok: false, text: `You can add up to ${MAX_REVIEW_PHOTOS} photos.` } : null);
    setPreparing(true);
    const added: Picked[] = [];
    for (const f of list) {
      const blob = await shrinkPhoto(f);
      const preview = URL.createObjectURL(blob);
      previews.current.push(preview);
      added.push({ id: nextId.current++, blob, preview });
    }
    setPicked((p) => [...p, ...added].slice(0, MAX_REVIEW_PHOTOS));
    setPreparing(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  function removePhoto(id: number) {
    setPicked((p) => p.filter((x) => x.id !== id));
  }

  function submit(form: HTMLFormElement) {
    const fd = new FormData(form);
    fd.delete("photo-picker");
    fd.set("productId", productId);
    fd.set("rating", String(rating));
    picked.forEach((p, i) => fd.append("photos", p.blob, `photo-${i + 1}.${p.blob.type === "image/png" ? "png" : p.blob.type === "image/webp" ? "webp" : "jpg"}`));
    start(async () => {
      try {
        const res = await fetch("/api/reviews", { method: "POST", body: fd });
        const json = (await res.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
        const ok = !!json?.ok;
        setResult({ ok, text: json?.message ?? (ok ? "Thank you!" : res.status === 413 ? "The photos are too large. Please try fewer or smaller photos." : "Something went wrong. Please try again.") });
        if (ok) {
          form.reset();
          setPicked([]);
        }
      } catch {
        setResult({ ok: false, text: "Your review couldn't be sent. Please check your connection and try again." });
      }
    });
  }

  if (result?.ok) {
    return (
      <div className="mt-6 border border-line bg-line-soft/40 p-6 text-sm">
        <p className="font-medium">{result.text}</p>
        <button type="button" onClick={onClose} className="mt-3 text-ink-muted underline">
          Close
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget);
      }}
      className="mt-6 grid gap-4 border border-line p-6 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <p className="label">Your rating</p>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              className="p-0.5"
            >
              <Star filled={(hover || rating) >= n} size={26} />
            </button>
          ))}
        </div>
      </div>
      <Field name="authorName" label="Your name" required />
      <Field name="authorCity" label="City (optional)" />
      <Field name="email" label="Email (not shown)" type="email" required />
      <Field name="title" label="Review title (optional)" />
      <div className="sm:col-span-2">
        <label className="label" htmlFor="review-body">
          Your review (English or Roman Urdu)
        </label>
        <textarea id="review-body" name="body" rows={4} required minLength={10} maxLength={2000} className="input" />
      </div>

      <div className="sm:col-span-2">
        <p className="label">Photos (optional)</p>
        <p className="text-xs text-ink-muted">
          Show the product you received, or yourself wearing it. Up to {MAX_REVIEW_PHOTOS} photos. They are shown publicly with your review once it has been checked.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {picked.map((p, i) => (
            <div key={p.id} className="relative h-20 w-20 overflow-hidden rounded bg-line-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.preview} alt={`Your photo ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(p.id)}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-sm leading-none text-white hover:bg-black/80"
              >
                ×
              </button>
            </div>
          ))}
          {picked.length < MAX_REVIEW_PHOTOS && (
            <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded border border-dashed border-line text-xs text-ink-muted transition-colors hover:border-ink hover:text-ink">
              <CameraIcon />
              {preparing ? "Adding…" : "Add photos"}
              <input
                ref={fileRef}
                name="photo-picker"
                type="file"
                accept={REVIEW_PHOTO_TYPES.join(",")}
                multiple
                disabled={preparing}
                onChange={(e) => addPhotos(e.currentTarget.files)}
                className="sr-only"
              />
            </label>
          )}
        </div>
      </div>

      {/* honeypot for bots; hidden from people */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending || preparing} className="btn-primary">
          {pending ? (picked.length ? "Sending photos…" : "Sending…") : "Submit review"}
        </button>
        <button type="button" onClick={onClose} className="text-sm text-ink-muted underline">
          Cancel
        </button>
        {result && !result.ok && <p className="text-sm text-sale">{result.text}</p>}
      </div>
    </form>
  );
}

function CameraIcon() {
  return (
    <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 8h3l1.6-2.4A1.5 1.5 0 0 1 9.9 5h4.2a1.5 1.5 0 0 1 1.3.6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

function Field({ name, label, type = "text", required }: { name: string; label: string; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="label" htmlFor={`review-${name}`}>
        {label}
      </label>
      <input id={`review-${name}`} name={name} type={type} required={required} maxLength={120} className="input" />
    </div>
  );
}
