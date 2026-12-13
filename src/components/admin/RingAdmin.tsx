"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { saveRing } from "@/app/actions/ring";
import { cutOutFigure } from "@/lib/ring/cutout";
import type { RingSettings } from "@/lib/ring/db";
import { cn } from "@/lib/utils";

type AdminProduct = { id: string; title: string; sku: string | null; gender: string | null; images: string[] };
type Entry = { productId: string; image: string | null };

const thumb = (url: string, w: 128 | 256 = 128) => `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=75`;

/** Admin → Homepage ring editor: products in order, the photo for each, the two headings. Saved in one go. */
export function RingAdmin({ min, max, initial, products }: { min: number; max: number; initial: RingSettings; products: AdminProduct[] }) {
  const [eyebrow, setEyebrow] = useState(initial.eyebrow);
  const [heading, setHeading] = useState(initial.heading);
  const [items, setItems] = useState<Entry[]>(initial.items);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, startSaving] = useTransition();

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => p.title.toLowerCase().includes(q) || (p.sku ?? "").toLowerCase().includes(q)).slice(0, 30);
  }, [products, query]);

  const change = (next: Entry[]) => {
    setItems(next);
    setDirty(true);
    setMessage(null);
  };
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    change(next);
  };
  const setImage = (i: number, image: string | null) => change(items.map((e, k) => (k === i ? { ...e, image } : e)));

  const save = () =>
    startSaving(async () => {
      const res = await saveRing({ eyebrow, heading, items });
      setMessage(res.ok ? { ok: true, text: "Saved. The homepage shows the new ring now." } : { ok: false, text: res.message ?? "Couldn't save." });
      if (res.ok) setDirty(false);
    });

  return (
    <div className="space-y-8">
      <section className="card space-y-4 p-5">
        <h2 className="font-medium">Headings</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            <span className="text-ink-muted">Small heading (above)</span>
            <input className="input mt-1 w-full" value={eyebrow} maxLength={120} onChange={(e) => (setEyebrow(e.target.value), setDirty(true))} />
          </label>
          <label className="block text-sm">
            <span className="text-ink-muted">Big heading</span>
            <input className="input mt-1 w-full" value={heading} maxLength={200} onChange={(e) => (setHeading(e.target.value), setDirty(true))} />
          </label>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-medium">
            Products in the ring <span className="text-sm font-normal text-ink-muted">({items.length} of {max}, at least {min})</span>
          </h2>
          {items.length < min && (
            <p className="text-sm text-sale">With fewer than {min} products, the homepage shows the 10 newest products instead.</p>
          )}
        </div>
        <ol className="space-y-3">
          {items.map((e, i) => {
            const p = byId.get(e.productId);
            return (
              <li key={e.productId} className="card p-4">
                {p ? (
                  <RingRow
                    index={i}
                    count={items.length}
                    product={p}
                    image={e.image ?? p.images[0] ?? null}
                    onMove={(dir) => move(i, dir)}
                    onRemove={() => change(items.filter((_, k) => k !== i))}
                    onImage={(url) => setImage(i, url)}
                  />
                ) : (
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-ink-muted">A product that is now hidden or deleted (it isn&apos;t shown on the homepage).</span>
                    <button type="button" className="btn-secondary" onClick={() => change(items.filter((_, k) => k !== i))}>
                      Remove
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-medium">Add a product</h2>
        <input className="input w-full" placeholder="Search by name or code…" value={query} onChange={(e) => setQuery(e.target.value)} />
        {results.length > 0 && (
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((p) => {
              const inRing = items.some((e) => e.productId === p.id);
              return (
                <li key={p.id} className="flex items-center gap-3 rounded border border-line p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb(p.images[0])} alt="" className="h-14 w-14 shrink-0 rounded bg-line-soft object-contain" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate">{p.title}</p>
                    <p className="text-xs text-ink-muted">
                      {p.sku ?? "No code"} · {p.images.length} photo{p.images.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
                    disabled={inRing || items.length >= max}
                    onClick={() => change([...items, { productId: p.id, image: null }])}
                  >
                    {inRing ? "Added" : "Add"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-line bg-white py-4">
        <button type="button" className="btn-primary" disabled={saving || !dirty} onClick={save}>
          {saving ? "Saving…" : "Save the ring"}
        </button>
        {message && <p className={cn("text-sm", message.ok ? "text-success" : "text-sale")}>{message.text}</p>}
        {dirty && !message && <p className="text-sm text-ink-muted">Unsaved changes</p>}
      </div>
    </div>
  );
}

/** One product: the photo it uses (with a preview of the cut-out), its other photos, upload, order, remove. */
function RingRow({
  index,
  count,
  product: p,
  image,
  onMove,
  onRemove,
  onImage,
}: {
  index: number;
  count: number;
  product: AdminProduct;
  image: string | null;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
  onImage: (url: string) => void;
}) {
  const [check, setCheck] = useState<{ url: string; preview: string | null; white: boolean } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const choices = image && !p.images.includes(image) ? [...p.images, image] : p.images;

  // Preview the cut-out exactly as the homepage makes it, and say if the photo isn't on plain white
  useEffect(() => {
    if (!image) return;
    let url: string | null = null;
    let stale = false;
    cutOutFigure(`/_next/image?url=${encodeURIComponent(image)}&w=750&q=90`)
      .then((res) => {
        url = res.url;
        if (!stale) setCheck({ url: image, preview: res.url, white: res.whiteEdge >= 0.9 });
      })
      .catch(() => !stale && setCheck({ url: image, preview: null, white: false }));
    return () => {
      stale = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [image]);

  const upload = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed");
      onImage(data.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const current = check && check.url === image ? check : null;
  return (
    <div className="flex flex-col gap-4 md:flex-row">
      <div className="flex shrink-0 gap-3">
        <span className="w-6 pt-1 text-sm tabular-nums text-ink-muted">{index + 1}</span>
        {/* How it stands in the ring */}
        <div className="relative aspect-[4/5] w-28 overflow-hidden rounded bg-[#edf1f5]">
          {current?.preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={current.preview} alt="" className="h-full w-full object-contain" />
          ) : image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb(image, 256)} alt="" className="h-full w-full object-contain object-bottom mix-blend-multiply" />
          ) : null}
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-medium">{p.title}</p>
            <p className="text-xs text-ink-muted">{p.sku ?? "No code"}</p>
          </div>
          <div className="flex gap-1">
            <button type="button" className="btn-secondary px-2.5 py-1 text-xs" disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move earlier">
              ↑
            </button>
            <button type="button" className="btn-secondary px-2.5 py-1 text-xs" disabled={index === count - 1} onClick={() => onMove(1)} aria-label="Move later">
              ↓
            </button>
            <button type="button" className="btn-secondary px-2.5 py-1 text-xs" onClick={onRemove}>
              Remove
            </button>
          </div>
        </div>
        {current && !current.white && (
          <p className="text-xs text-sale">This photo isn&apos;t on plain white, so its background can&apos;t be cut away. Pick a photo on white if there is one.</p>
        )}
        <p className="text-xs text-ink-muted">Photo for the ring:</p>
        <ul className="flex flex-wrap gap-2">
          {choices.map((url) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => onImage(url)}
                aria-pressed={url === image}
                className={cn("block h-16 w-16 overflow-hidden rounded border-2 bg-white", url === image ? "border-ink" : "border-transparent hover:border-line")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(url)} alt="" className="h-full w-full object-contain" />
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex h-16 w-16 items-center justify-center rounded border-2 border-dashed border-line text-center text-[11px] leading-tight text-ink-muted hover:border-ink hover:text-ink"
            >
              {uploading ? "Uploading…" : "Upload a photo"}
            </button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </li>
        </ul>
        {uploadError && <p className="text-xs text-sale">{uploadError}</p>}
      </div>
    </div>
  );
}
