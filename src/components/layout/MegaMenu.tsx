"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { NavBrand, NavColumn, NavItem, NavLink } from "@/lib/queries/nav";
import { PHOTO_QUALITY } from "@/lib/images";
import { DEPARTMENT_POSSESSIVE } from "@/lib/queries/parse-filters";
import { cn } from "@/lib/utils";
import { STORE_PHONE, WHATSAPP_URL } from "./SocialContact";

/** Does this menu entry open a panel under the menu bar? */
export const hasMenuPanel = (item: NavItem) => item.columns.length > 0 || (item.brands?.length ?? 0) > 0;

/** "Other" under Trousers reads "Other trousers". */
export const leafName = (leaf: { name: string }, col: { name: string }) =>
  leaf.name === "Other" ? `Other ${col.name.toLowerCase()}` : leaf.name;

export const possessive = (name: string) => DEPARTMENT_POSSESSIVE[name] ?? name;

export const styles = (n: number) => `${n.toLocaleString("en-GB")} ${n === 1 ? "style" : "styles"} in stock`;

/**
 * Categories without sub-categories (Dresses, Coats and Jackets) are shown together as one group, first;
 * each category with sub-categories is a group of its own, headed by its name.
 */
export function menuGroups(columns: NavColumn[]) {
  const flat = columns.filter((c) => c.children.length === 0);
  const deep = columns.filter((c) => c.children.length > 0);
  return { flat, deep };
}

/** The panel under the menu bar for one menu entry (desktop). */
export function MegaMenu({ item, freeDeliveryOver }: { item: NavItem; freeDeliveryOver: string | null }) {
  return (
    <div className="animate-fade-in border-t border-line bg-white text-ink [text-shadow:none]">
      {item.brands?.length ? (
        <BrandsPanel brands={item.brands} />
      ) : item.columns.every((c) => c.children.length === 0) ? (
        <CardsPanel item={item} />
      ) : (
        <DepartmentPanel item={item} />
      )}
      <ServiceStrip freeDeliveryOver={freeDeliveryOver} />
    </div>
  );
}

/* ── department (Women, Men, Kids): intro | category groups | photo of the hovered category ── */

type Preview = { name: string; href: string; image: string | null; description?: string | null };

function DepartmentPanel({ item }: { item: NavItem }) {
  const { flat, deep } = menuGroups(item.columns);
  const first = item.columns.find((c) => c.image) ?? item.columns[0];
  const [preview, setPreview] = useState<Preview>({ ...first });
  const show = (p: Preview) => p.image && setPreview(p);

  return (
    <div className="container-site grid grid-cols-[minmax(160px,200px)_1fr_minmax(220px,280px)] gap-10 py-8 xl:gap-14">
      <Intro item={item} />

      <div className="grid grid-cols-3 content-start gap-x-8 gap-y-7">
        {flat.length > 0 && (
          <Group title="Categories">
            {flat.map((col) => (
              <MenuLink key={col.slug} href={col.href} active={preview.href === col.href} onHover={() => show(col)}>
                {col.name}
              </MenuLink>
            ))}
          </Group>
        )}
        {deep.map((col) => (
          <Group key={col.slug} title={col.name} href={col.href} onHover={() => show(col)}>
            {col.children.map((leaf) => (
              <MenuLink
                key={leaf.slug}
                href={leaf.href}
                active={preview.href === leaf.href}
                onHover={() => show({ name: leafName(leaf, col), href: leaf.href, image: leaf.image })}
              >
                {leafName(leaf, col)}
              </MenuLink>
            ))}
          </Group>
        ))}
      </div>

      <PreviewCard preview={preview} />
    </div>
  );
}

function Intro({ item }: { item: NavItem }) {
  return (
    <div>
      <Link href={item.href} className="block text-3xl font-light tracking-tight hover:opacity-75">
        {item.name}
      </Link>
      {!!item.count && <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-ink-muted">{styles(item.count)}</p>}
      <div className="mt-5 space-y-2 text-sm">
        <Link href={item.href} className="block text-ink hover:underline">
          Shop all {possessive(item.name).toLowerCase()} →
        </Link>
        <Link href={`${item.href}?save=1`} className="flex items-center gap-2 text-sale hover:underline">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sale" />
          On offer
        </Link>
      </div>
      {!!item.sizes?.length && (
        <div className="mt-6">
          <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-ink-muted">{item.sizesTitle}</p>
          <Chips links={item.sizes} />
        </div>
      )}
      {!!item.labels?.length && (
        <div className="mt-6">
          <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-ink-muted">Top labels</p>
          <ul className="space-y-1.5 text-sm">
            {item.labels.slice(0, 5).map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-ink-soft hover:text-ink hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Group({ title, href, onHover, children }: { title: string; href?: string; onHover?: () => void; children: React.ReactNode }) {
  return (
    <div>
      {href ? (
        <Link
          href={href}
          onMouseEnter={onHover}
          onFocus={onHover}
          className="mb-2.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted hover:text-ink"
        >
          {title}
        </Link>
      ) : (
        <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">{title}</p>
      )}
      <ul className="space-y-1.5">{children}</ul>
    </div>
  );
}

function MenuLink({ href, active, onHover, children }: { href: string; active?: boolean; onHover?: () => void; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        onMouseEnter={onHover}
        onFocus={onHover}
        className={cn("inline-block text-[15px] transition-[color,transform] duration-200", active ? "translate-x-1 text-ink" : "text-ink-soft hover:text-ink")}
      >
        {children}
      </Link>
    </li>
  );
}

/** The hovered category's photo, name and link. Keeps the last photo up until the next one has loaded. */
function PreviewCard({ preview }: { preview: Preview }) {
  const [shown, setShown] = useState(preview.image);
  const loading = preview.image && preview.image !== shown ? preview.image : null;
  return (
    <div>
      <Link href={preview.href} className="relative block aspect-[4/5] overflow-hidden bg-paper">
        {shown && <Image key={shown} src={shown} alt="" fill sizes="280px" quality={PHOTO_QUALITY} className="animate-fade-in object-cover" />}
        {loading && (
          <Image key={loading} src={loading} alt="" fill sizes="280px" quality={PHOTO_QUALITY} className="object-cover opacity-0" onLoad={() => setShown(loading)} />
        )}
      </Link>
      <p className="mt-3 text-lg font-light">{preview.name}</p>
      {preview.description && <p className="mt-0.5 line-clamp-2 text-xs text-ink-muted">{preview.description}</p>}
      <Link href={preview.href} className="mt-1.5 inline-block text-[11px] uppercase tracking-[0.14em] text-ink hover:underline">
        Shop {preview.name} →
      </Link>
    </div>
  );
}

/* ── departments whose categories have no sub-categories (Beauty, Jewellery): a row of photo cards ── */

function CardsPanel({ item }: { item: NavItem }) {
  return (
    <div className="container-site grid grid-cols-[minmax(160px,200px)_1fr] gap-10 py-8 xl:gap-14">
      <Intro item={item} />
      <div className="grid grid-cols-4 gap-x-5 gap-y-6 xl:grid-cols-6">
        {item.columns.map((col) => (
          <Link key={col.slug} href={col.href} className="group block">
            <div className="relative aspect-square overflow-hidden bg-paper">
              {col.image && (
                <Image
                  src={col.image}
                  alt=""
                  fill
                  sizes="200px"
                  quality={PHOTO_QUALITY}
                  className="object-cover transition-transform duration-500 ease-premium group-hover:scale-[1.04]"
                />
              )}
            </div>
            <p className="mt-2 text-[15px] font-light">{col.name}</p>
            <p className="text-[11px] uppercase tracking-[0.14em] text-ink-muted group-hover:text-ink">Shop →</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ── Brands: A to Z with a search box ── */

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
export const firstLetter = (name: string) => {
  const c = name.trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : "#";
};

export function useBrandFilter(brands: NavBrand[]) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? brands.filter((b) => b.name.toLowerCase().includes(s)) : brands;
  }, [brands, q]);
  return { q, setQ, shown };
}

function BrandsPanel({ brands }: { brands: NavBrand[] }) {
  const { q, setQ, shown } = useBrandFilter(brands);
  const letters = new Set(brands.map((b) => firstLetter(b.name)));
  const list = useRef<HTMLDivElement>(null);
  // The list box is the brands' offsetParent (relative), so a brand's offsetTop is its place in the list.
  const jump = (letter: string) => {
    const el = list.current?.querySelector<HTMLElement>(`[data-brand-letter="${letter}"]`);
    if (el) list.current!.scrollTo({ top: el.offsetTop, behavior: "smooth" });
  };

  return (
    <div className="container-site grid grid-cols-[minmax(160px,200px)_1fr] gap-10 py-8 xl:gap-14">
      <div>
        <Link href="/brands" className="block text-3xl font-light tracking-tight hover:opacity-75">
          Brands
        </Link>
        <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-ink-muted">{brands.length} labels in stock now</p>
        <label className="mt-5 flex items-center gap-2 border border-line px-3 py-2 text-sm focus-within:border-ink">
          <SearchGlyph />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a brand" className="w-full bg-transparent outline-none" />
        </label>
        <Link href="/brands" className="mt-4 block text-sm hover:underline">
          All brands →
        </Link>
      </div>

      <div>
        {!q && (
          <div className="mb-4 flex flex-wrap gap-x-3 gap-y-1 text-[13px]">
            {ALPHABET.map((l) =>
              letters.has(l) ? (
                <button key={l} type="button" onClick={() => jump(l)} className="text-ink-soft hover:text-ink hover:underline">
                  {l}
                </button>
              ) : (
                <span key={l} className="text-line">
                  {l}
                </span>
              ),
            )}
          </div>
        )}
        <div ref={list} className="relative max-h-[320px] overflow-y-auto pb-10 pr-2 [mask-image:linear-gradient(to_bottom,black_80%,transparent)]">
          {shown.length === 0 && <p className="text-sm text-ink-muted">No brand called “{q}” in stock right now.</p>}
          <ul className="grid grid-cols-4 gap-x-6">
            {shown.map((b, i) => {
              const l = firstLetter(b.name);
              const startsLetter = i === 0 || firstLetter(shown[i - 1].name) !== l;
              return (
                <li key={b.slug} data-brand-letter={startsLetter ? l : undefined} className="border-b border-line-soft">
                  <Link href={b.href} className="block py-1.5 text-[15px] text-ink-soft hover:text-ink">
                    {b.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ── shared bits ── */

export function Chips({ links, className }: { links: NavLink[]; className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className="min-w-9 border border-line bg-white px-2 py-1 text-center text-xs text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          {l.label}
        </Link>
      ))}
    </div>
  );
}

/** Delivery, payment, returns and help, along the bottom of every menu panel. */
export function ServiceStrip({ freeDeliveryOver, dark }: { freeDeliveryOver: string | null; dark?: boolean }) {
  const facts = [
    { title: "Delivery", text: freeDeliveryOver ? `All over Pakistan · free over ${freeDeliveryOver}` : "All over Pakistan" },
    { title: "Pay", text: "Cash on delivery · Easypaisa · JazzCash" },
    { title: "Returns", text: "Free within 14 days" },
  ];
  return (
    <div className={dark ? "" : "border-t border-line bg-paper"}>
      <div className={cn(dark ? "space-y-2.5" : "container-site flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-3")}>
        {facts.map((f) => (
          <p key={f.title} className="text-xs">
            <span className={cn("mr-2 font-medium uppercase tracking-[0.12em]", dark ? "text-white/60" : "text-ink-muted")}>{f.title}</span>
            <span className={dark ? "text-white" : "text-ink-soft"}>{f.text}</span>
          </p>
        ))}
        <p className="text-xs">
          <span className={cn("mr-2 font-medium uppercase tracking-[0.12em]", dark ? "text-white/60" : "text-ink-muted")}>Help</span>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={cn("hover:underline", dark ? "text-white" : "text-ink-soft")}>
            WhatsApp {STORE_PHONE}
          </a>
        </p>
      </div>
    </div>
  );
}

export const SearchGlyph = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden className="shrink-0 text-ink-muted">
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4-4" />
  </svg>
);
