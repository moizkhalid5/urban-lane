"use client";

import Image from "next/image";
import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { PHOTO_QUALITY } from "@/lib/images";
import type { PublicReview } from "@/lib/reviews/queries";
import { Stars } from "./Stars";

export type ViewerPhoto = { url: string; review: PublicReview };

/** All photos of these reviews, in review order, each with its review (for the viewer's caption). */
export function photosOf(reviews: PublicReview[]): ViewerPhoto[] {
  return reviews.flatMap((review) => review.photos.map((p) => ({ url: p.url, review })));
}

export const photoAlt = (r: PublicReview) => `Photo from ${r.authorName}'s review`;

/**
 * Full-screen view of customers' review photos: one at a time with the review's name and stars, arrows
 * (and swipe, and ← → keys) to the next one, Esc or × to close.
 */
export function ReviewPhotoViewer({ photos, index, onIndex, onClose }: { photos: ViewerPhoto[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ x: number; id: number } | null>(null);
  const n = photos.length;
  const photo = photos[index];
  const go = (dir: -1 | 1) => onIndex((index + dir + n) % n);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && n > 1) onIndex((index - 1 + n) % n);
      else if (e.key === "ArrowRight" && n > 1) onIndex((index + 1) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, n, onClose, onIndex]);

  if (!photo) return null;
  const r = photo.review;

  const onPointerDown = (e: ReactPointerEvent) => {
    swipe.current = { x: e.clientX, id: e.pointerId };
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || s.id !== e.pointerId || n < 2) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Customer photos" className="fixed inset-0 z-[200] flex flex-col bg-black/95 text-white" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex items-center justify-between px-4 py-3 text-sm">
        <span className="tabular-nums text-white/70">{n > 1 ? `${index + 1} / ${n}` : ""}</span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close photos" className="flex h-10 w-10 items-center justify-center rounded-full text-2xl hover:bg-white/10">
          ×
        </button>
      </div>

      <div className="relative min-h-0 flex-1 touch-pan-y select-none" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onClick={(e) => e.target === e.currentTarget && onClose()}>
        <Image key={photo.url} src={photo.url} alt={photoAlt(r)} fill sizes="100vw" quality={PHOTO_QUALITY} className="pointer-events-none object-contain" draggable={false} />
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-2xl hover:bg-black/60">
              ‹
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-2xl hover:bg-black/60">
              ›
            </button>
          </>
        )}
      </div>

      <div className="mx-auto w-full max-w-2xl px-5 pb-6 pt-4 text-sm">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Stars value={r.rating} size={14} />
          <span className="font-medium">
            {r.authorName}
            {r.authorCity && <span className="font-normal text-white/70">, {r.authorCity}</span>}
          </span>
          {r.verifiedPurchase && <span className="text-xs text-[#7fd6a4]">✓ Verified buyer</span>}
        </div>
        {(r.title || r.body) && (
          <p className="mt-2 line-clamp-3 text-white/80">
            {r.title && <span className="font-medium text-white">{r.title} </span>}
            {r.body}
          </p>
        )}
      </div>
    </div>
  );
}
