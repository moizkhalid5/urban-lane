"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { saveReview } from "@/app/actions/reviews";
import { Star } from "@/components/reviews/Stars";
import { SOURCE_LABELS } from "@/lib/reviews/labels";

export type ReviewEditorData = {
  productId: string;
  authorName: string;
  authorCity: string;
  rating: number;
  title: string;
  body: string;
  source: string;
  status: string;
  verifiedPurchase: boolean;
  featured: boolean;
  reviewedAt: string; // yyyy-mm-dd
  /** photos in order ("/uploads/<file>") */
  photos: string[];
};

const MAX_PHOTOS = 8;

/** Admin → Reviews: add a review from customer feedback (WhatsApp, Instagram…) or edit an existing one. */
export function ReviewEditor({
  id,
  initial,
  products,
  returnTo = "/admin/reviews",
}: {
  id: string | null;
  initial: ReviewEditorData;
  products: { id: string; title: string }[];
  /** where to go after saving or cancelling */
  returnTo?: string;
}) {
  const router = useRouter();
  const [d, setD] = useState(initial);
  const [filter, setFilter] = useState("");
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof ReviewEditorData>(k: K, v: ReviewEditorData[K]) => setD((s) => ({ ...s, [k]: v }));

  const options = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const list = q ? products.filter((p) => p.title.toLowerCase().includes(q)) : products;
    // keep the selected product in the list even when filtered out
    const selected = products.find((p) => p.id === d.productId);
    return selected && !list.includes(selected) ? [selected, ...list] : list;
  }, [products, filter, d.productId]);

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    setMsg(null);
    setUploading(true);
    const added: string[] = [];
    for (const file of [...files].slice(0, Math.max(0, MAX_PHOTOS - d.photos.length))) {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload?purpose=review", { method: "POST", body: form });
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (json.url) added.push(json.url);
      else setMsg({ ok: false, text: json.error ?? `Couldn't upload ${file.name}.` });
    }
    setD((s) => ({ ...s, photos: [...s.photos, ...added].slice(0, MAX_PHOTOS) }));
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  const movePhoto = (i: number, dir: -1 | 1) =>
    setD((s) => {
      const j = i + dir;
      if (j < 0 || j >= s.photos.length) return s;
      const photos = [...s.photos];
      [photos[i], photos[j]] = [photos[j], photos[i]];
      return { ...s, photos };
    });

  function save() {
    setMsg(null);
    start(async () => {
      const res = await saveReview(id, d);
      if (res.ok) {
        router.push(returnTo);
        router.refresh();
      } else {
        setMsg({ ok: false, text: res.message ?? "Couldn't save." });
      }
    });
  }

  return (
    <div className="max-w-2xl space-y-6">
      {msg && <p className={`text-sm ${msg.ok ? "text-success" : "text-sale"}`}>{msg.text}</p>}

      <section className="card space-y-4 p-5">
        <h2 className="font-medium">Product</h2>
        <div>
          <label className="label">Search products</label>
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Type to filter, e.g. charcoal jacket" className="input" />
        </div>
        <div>
          <label className="label">Product reviewed</label>
          <select value={d.productId} onChange={(e) => set("productId", e.target.value)} className="input">
            <option value="">No specific product (review of the store)</option>
            {options.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-ink-muted">
            {filter ? `${options.length} matching products` : `${products.length} products`}. A review of the store in
            general doesn&apos;t count towards any product&apos;s stars, but can be shown on the homepage.
          </p>
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-medium">Review</h2>
        <div>
          <label className="label">Rating</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => set("rating", n)} className="p-0.5">
                <Star filled={d.rating >= n} size={28} />
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Text label="Customer name" value={d.authorName} onChange={(v) => set("authorName", v)} />
          <Text label="City (optional)" value={d.authorCity} onChange={(v) => set("authorCity", v)} />
        </div>
        <Text label="Title (optional)" value={d.title} onChange={(v) => set("title", v)} />
        <div>
          <label className="label">Review text (as the customer wrote it, English or Roman Urdu)</label>
          <textarea value={d.body} onChange={(e) => set("body", e.target.value)} rows={5} className="input" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Received via</label>
            <select value={d.source} onChange={(e) => set("source", e.target.value)} className="input">
              {Object.entries(SOURCE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Date the customer gave it</label>
            <input type="date" value={d.reviewedAt} max={new Date().toISOString().slice(0, 10)} onChange={(e) => set("reviewedAt", e.target.value)} className="input" />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={d.verifiedPurchase} onChange={(e) => set("verifiedPurchase", e.target.checked)} className="h-4 w-4 accent-ink" />
          Verified buyer (this customer bought the product from us)
        </label>
      </section>

      <section className="card space-y-4 p-5">
        <div>
          <h2 className="font-medium">Photos</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Photos the customer added, or sent you (for example on WhatsApp): the product they received, or them wearing it. Shown with the review on the product
            page once it is approved. Only use photos the customer is happy to have shown. Remove anything unsuitable before approving.
          </p>
        </div>
        {d.photos.length > 0 && (
          <ul className="flex flex-wrap gap-3">
            {d.photos.map((url, i) => (
              <li key={url} className="w-28">
                <a href={url} target="_blank" rel="noreferrer" className="block h-28 w-28 overflow-hidden rounded bg-line-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                </a>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="flex gap-1">
                    <button type="button" onClick={() => movePhoto(i, -1)} disabled={i === 0} aria-label="Move earlier" className="px-1 disabled:opacity-30">
                      ←
                    </button>
                    <button type="button" onClick={() => movePhoto(i, 1)} disabled={i === d.photos.length - 1} aria-label="Move later" className="px-1 disabled:opacity-30">
                      →
                    </button>
                  </span>
                  <button type="button" onClick={() => set("photos", d.photos.filter((u) => u !== url))} className="text-sale hover:underline">
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {d.photos.length < MAX_PHOTOS && (
          <label className="btn-secondary inline-flex cursor-pointer">
            {uploading ? "Uploading…" : "Add photos"}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading} onChange={(e) => addPhotos(e.currentTarget.files)} className="sr-only" />
          </label>
        )}
        {d.photos.length > 0 && <p className="text-xs text-ink-muted">Changes to photos are kept when you save the review.</p>}
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-medium">Publishing</h2>
        <div>
          <label className="label">Status</label>
          <select value={d.status} onChange={(e) => set("status", e.target.value)} className="input">
            <option value="APPROVED">Approved: shown on the website</option>
            <option value="PENDING">Pending: waiting for approval</option>
            <option value="HIDDEN">Hidden: not shown</option>
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={d.featured} onChange={(e) => set("featured", e.target.checked)} className="h-4 w-4 accent-ink" />
          Show on the homepage in &ldquo;Customer reviews&rdquo;
        </label>
      </section>

      <div className="flex items-center gap-3">
        <button type="button" onClick={save} disabled={pending || uploading} className="btn-primary">
          {pending ? "Saving…" : "Save review"}
        </button>
        <Link href={returnTo} className="btn-secondary">
          Cancel
        </Link>
      </div>
    </div>
  );
}

function Text({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="input" />
    </div>
  );
}
