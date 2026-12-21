"use client";

import Image from "next/image";
import { Logo, LOGO_COLOUR } from "./Logo";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavItem } from "@/lib/queries/nav";
import { PHOTO_QUALITY } from "@/lib/images";
import { isRedNavItem } from "@/lib/sale-nav";
import { cn } from "@/lib/utils";
import { CurrencySwitcher } from "./CurrencySwitcher";
import { Chips, SearchGlyph, ServiceStrip, firstLetter, leafName, menuGroups, possessive, useBrandFilter } from "./MegaMenu";

type Props = {
  nav: NavItem[];
  isAuthed: boolean;
  isStaff: boolean;
  currencies: { code: string; symbol: string; flag: string }[];
  activeCurrency: string;
  freeDeliveryOver: string | null;
  onClose: () => void;
};

/** Departments shown as photo tiles at the top of the phone menu: those with sub-categories (Women, Men, Kids). */
const isTile = (item: NavItem) => !!item.image && item.columns.some((c) => c.children.length > 0);

/**
 * The phone menu: a full-screen sheet. Women, Men and Kids are photo tiles; tapping one slides in its own
 * page of categories (grouped, each with a small photo), sizes and top brands. Brands slides in an A to Z
 * list with a search box. Everything else is a plain row; Beauty and Jewellery open in place (+).
 */
export function MobileMenu({ nav, isAuthed, isStaff, currencies, activeCurrency, freeDeliveryOver, onClose }: Props) {
  const [panel, setPanel] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const tiles = nav.filter(isTile);
  const rows = nav.filter((i) => !isTile(i));
  const brandsItem = nav.find((i) => i.brands?.length);
  const open = panel ? nav.find((i) => i.slug === panel) : undefined;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (panel ? setPanel(null) : onClose());
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, onClose]);

  return (
    <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 flex animate-drawer-in flex-col overflow-hidden bg-paper sm:right-auto sm:w-[420px]">
        {/* logo centred, close button on the right */}
        <div className="relative flex h-14 shrink-0 items-center justify-end border-b border-line bg-white px-4">
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ color: LOGO_COLOUR }}>
            <Logo className="h-5" />
            <span className="sr-only">Urban Lane</span>
          </span>
          <button type="button" onClick={onClose} aria-label="Close menu" className="-mr-2 p-2">
            <CloseGlyph />
          </button>
        </div>

        <div className="relative flex-1">
          {/* main page */}
          <div
            className={cn(
              "absolute inset-0 overflow-y-auto overscroll-contain px-4 pb-10 pt-4 transition-transform duration-300 ease-premium motion-reduce:transition-none",
              open && "-translate-x-full",
            )}
            aria-hidden={!!open}
          >
            <MenuSearch onDone={onClose} />

            {tiles.length > 0 && (
              <div className={cn("mt-4 grid gap-2.5", tiles.length === 2 || tiles.length === 4 ? "grid-cols-2" : "grid-cols-3")}>
                {tiles.map((t) => (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() => setPanel(t.slug)}
                    className="group relative aspect-[3/4] overflow-hidden bg-line-soft text-left"
                  >
                    <Image src={t.image!} alt="" fill sizes="(max-width: 420px) 33vw, 140px" quality={PHOTO_QUALITY} className="object-cover" />
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                    <span className="absolute inset-x-2.5 bottom-2.5 text-white">
                      <span className="block text-2xl font-light leading-tight">{t.name}</span>
                      {!!t.count && <span className="block text-[11px] uppercase tracking-[0.12em] text-white/85">{t.count.toLocaleString("en-GB")} styles →</span>}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <ul className="mt-4 divide-y divide-line-soft bg-white">
              {rows.map((item) =>
                item.brands?.length ? (
                  <li key={item.slug}>
                    <RowButton onClick={() => setPanel(item.slug)} hint={`${item.brands.length} labels`}>
                      {item.name}
                    </RowButton>
                  </li>
                ) : item.columns.length > 0 ? (
                  <li key={item.slug}>
                    <button
                      type="button"
                      onClick={() => setExpanded((e) => (e === item.slug ? null : item.slug))}
                      aria-expanded={expanded === item.slug}
                      className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[17px]"
                    >
                      {item.name}
                      <span aria-hidden className={cn("text-lg font-light text-ink-muted transition-transform", expanded === item.slug && "rotate-45")}>
                        +
                      </span>
                    </button>
                    {expanded === item.slug && (
                      <ul className="pb-2">
                        <li>
                          <Link href={item.href} onClick={onClose} className="block px-4 py-2 pl-7 text-base text-ink">
                            All {item.name.toLowerCase()}
                          </Link>
                        </li>
                        {item.columns.map((col) => (
                          <li key={col.slug}>
                            <Link href={col.href} onClick={onClose} className="flex items-center gap-3 px-4 py-1.5 pl-7 text-base text-ink-soft">
                              <Thumb src={col.image} />
                              {col.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ) : (
                  <li key={item.slug}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={cn("flex items-center gap-2 px-4 py-3.5 text-[17px]", isRedNavItem(item.slug) ? "text-sale" : "text-ink")}
                    >
                      {isRedNavItem(item.slug) && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sale" />}
                      {item.name}
                    </Link>
                  </li>
                ),
              )}
            </ul>

            {brandsItem && (
              <div className="mt-6">
                <div className="mb-2 flex items-baseline justify-between">
                  <p className="text-xs uppercase tracking-[0.14em] text-ink-muted">Our labels</p>
                  <button type="button" onClick={() => setPanel(brandsItem.slug)} className="text-xs underline underline-offset-2">
                    All A–Z
                  </button>
                </div>
                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
                  {(brandsItem.labels?.length ? brandsItem.labels : brandsItem.brands!.slice(0, 12).map((b) => ({ label: b.name, href: b.href }))).map((b) => (
                    <Link key={b.href} href={b.href} onClick={onClose} className="shrink-0 whitespace-nowrap border border-line bg-white px-4 py-2.5 text-[15px]">
                      {b.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 bg-ink p-4 text-white">
              <ServiceStrip freeDeliveryOver={freeDeliveryOver} dark />
              <div className="mt-4 space-y-1 border-t border-white/15 pt-3 text-base">
                <Link href={isAuthed ? "/account" : "/login"} onClick={onClose} className="flex justify-between py-1.5">
                  <span className="text-white/60">Account</span>
                  <span>{isAuthed ? "My account ›" : "Log in ›"}</span>
                </Link>
                {isStaff && (
                  <Link href="/admin" onClick={onClose} className="flex justify-between py-1.5">
                    <span className="text-white/60">Staff</span>
                    <span>Admin ›</span>
                  </Link>
                )}
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-white/60">Currency</span>
                  <CurrencySwitcher currencies={currencies} active={activeCurrency} openUp light />
                </div>
              </div>
            </div>
          </div>

          {/* a department's page, or the brands list, sliding in from the right */}
          <div
            className={cn(
              "absolute inset-0 overflow-y-auto overscroll-contain bg-paper px-4 pb-10 pt-3 transition-transform duration-300 ease-premium motion-reduce:transition-none",
              open ? "translate-x-0" : "pointer-events-none translate-x-full",
            )}
            aria-hidden={!open}
          >
            {open && (
              <>
                <button type="button" onClick={() => setPanel(null)} className="mb-2 flex items-center gap-1 py-1 text-xs uppercase tracking-[0.14em] text-ink-muted">
                  <span aria-hidden className="text-base leading-none">‹</span> Menu
                </button>
                {open.brands?.length ? <BrandsPage item={open} onClose={onClose} /> : <DepartmentPage item={open} onClose={onClose} />}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DepartmentPage({ item, onClose }: { item: NavItem; onClose: () => void }) {
  const { flat, deep } = menuGroups(item.columns);
  return (
    <>
      <div className="flex items-baseline justify-between">
        <h2 className="text-4xl font-light tracking-tight">{item.name}</h2>
        {!!item.count && <span className="text-xs uppercase tracking-[0.12em] text-ink-muted">{item.count.toLocaleString("en-GB")} styles</span>}
      </div>
      <div className="mt-3 flex gap-2">
        <Link href={item.href} onClick={onClose} className="bg-ink px-4 py-3 text-sm font-medium uppercase tracking-[0.1em] text-white">
          Shop all {possessive(item.name).toLowerCase()} →
        </Link>
        <Link href={`${item.href}?save=1`} onClick={onClose} className="flex items-center gap-1.5 border border-line bg-white px-4 py-3 text-sm uppercase tracking-[0.1em] text-sale">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sale" />
          On offer
        </Link>
      </div>

      {flat.length > 0 && (
        <Section title="Categories">
          {flat.map((col) => (
            <Row key={col.slug} href={col.href} image={col.image} onClose={onClose}>
              {col.name}
            </Row>
          ))}
        </Section>
      )}
      {deep.map((col) => (
        <Section key={col.slug} title={col.name}>
          <Row href={col.href} image={col.image} onClose={onClose}>
            All {col.name.toLowerCase()}
          </Row>
          {col.children.map((leaf) => (
            <Row key={leaf.slug} href={leaf.href} image={leaf.image} onClose={onClose}>
              {leafName(leaf, col)}
            </Row>
          ))}
        </Section>
      ))}

      {!!item.labels?.length && (
        <div className="mt-6">
          <p className="mb-2 text-xs uppercase tracking-[0.14em] text-ink-muted">Top labels in {possessive(item.name).toLowerCase()}</p>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
            {item.labels.map((l) => (
              <Link key={l.href} href={l.href} onClick={onClose} className="shrink-0 whitespace-nowrap border border-line bg-white px-4 py-2.5 text-[15px]">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
      {!!item.sizes?.length && (
        <div className="mt-6" onClick={onClose}>
          <p className="mb-2 text-xs uppercase tracking-[0.14em] text-ink-muted">{item.sizesTitle}</p>
          <Chips links={item.sizes} className="[&>a]:px-3.5 [&>a]:py-2.5 [&>a]:text-[15px]" />
        </div>
      )}
    </>
  );
}

function BrandsPage({ item, onClose }: { item: NavItem; onClose: () => void }) {
  const { q, setQ, shown } = useBrandFilter(item.brands!);
  return (
    <>
      <h2 className="text-4xl font-light tracking-tight">Brands</h2>
      <p className="mt-1 text-xs uppercase tracking-[0.12em] text-ink-muted">{item.brands!.length} labels in stock now</p>
      <label className="mt-4 flex items-center gap-2 border border-line bg-white px-3 py-2.5 text-[17px] focus-within:border-ink">
        <SearchGlyph />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a brand" className="w-full bg-transparent outline-none" />
      </label>
      {shown.length === 0 && <p className="mt-4 text-sm text-ink-muted">No brand called “{q}” in stock right now.</p>}
      <ul className="mt-3">
        {shown.map((b, i) => {
          const l = firstLetter(b.name);
          const head = !q && (i === 0 || firstLetter(shown[i - 1].name) !== l);
          return (
            <li key={b.slug}>
              {head && <p className="mt-4 pb-1 text-sm italic text-ink-muted">{l}</p>}
              <Link href={b.href} onClick={onClose} className="block border-b border-line-soft py-3 text-lg font-light">
                {b.name}
              </Link>
            </li>
          );
        })}
      </ul>
      <Link href="/brands" onClick={onClose} className="mt-5 inline-block text-sm underline underline-offset-2">
        See all brands →
      </Link>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <p className="mb-2 text-xs uppercase tracking-[0.14em] text-ink-muted">{title}</p>
      <ul className="divide-y divide-line-soft bg-white">{children}</ul>
    </div>
  );
}

function Row({ href, image, onClose, children }: { href: string; image: string | null; onClose: () => void; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} onClick={onClose} className="flex items-center gap-3 px-3 py-2 text-[17px]">
        <Thumb src={image} />
        <span className="flex-1">{children}</span>
        <span aria-hidden className="text-ink-muted">›</span>
      </Link>
    </li>
  );
}

function RowButton({ onClick, hint, children }: { onClick: () => void; hint?: string; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[17px]">
      {children}
      <span className="text-xs text-ink-muted">
        {hint} <span aria-hidden>›</span>
      </span>
    </button>
  );
}

function Thumb({ src }: { src: string | null }) {
  return (
    <span className="relative h-12 w-10 shrink-0 overflow-hidden bg-paper">
      {src && <Image src={src} alt="" fill sizes="40px" quality={PHOTO_QUALITY} className="object-cover" />}
    </span>
  );
}

function MenuSearch({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (!q.trim()) return;
        router.push(`/search?q=${encodeURIComponent(q.trim())}`);
        onDone();
      }}
      className="flex items-center border border-line bg-white"
    >
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, brands…" className="w-full bg-transparent px-3 py-2.5 text-[17px] outline-none" />
      <button type="submit" aria-label="Search" className="px-3 py-2.5">
        <SearchGlyph />
      </button>
    </form>
  );
}

const CloseGlyph = () => (
  <svg className="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
