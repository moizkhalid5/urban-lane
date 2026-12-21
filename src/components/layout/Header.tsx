"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { NavItem } from "@/lib/queries/nav";
import { CurrencySwitcher } from "./CurrencySwitcher";
import { cn } from "@/lib/utils";
import { PhoneLink, SocialLinks } from "./SocialContact";
import { AnnouncementTicker } from "./AnnouncementTicker";
import { HERO_ELEMENT_ID, heroForPath } from "@/lib/collection-heroes";
import { isRedNavItem } from "@/lib/sale-nav";
import { MegaMenu, hasMenuPanel } from "./MegaMenu";
import { MobileMenu } from "./MobileMenu";
import { Logo, LOGO_COLOUR } from "./Logo";

type Props = {
  nav: NavItem[];
  currencies: { code: string; symbol: string; flag: string }[];
  activeCurrency: string;
  announcement?: string | null;
  isAuthed: boolean;
  isStaff: boolean;
  cartCount: number;
  /** "Rs 15,000" (Admin → Settings), for the delivery line in the menu; null when delivery is never free */
  freeDeliveryOver: string | null;
};

export function Header({ nav, currencies, activeCurrency, announcement, isAuthed, isStaff, cartCount, freeDeliveryOver }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  // Pages that start with a full-width banner (homepage, Outlet): the menu row is see-through over the
  // banner's picture and turns white once the banner has scrolled away beneath it, or while a mega menu
  // or the search bar is open.
  const pathname = usePathname();
  const pageHero = heroForPath(pathname);
  const heroPage = !!pageHero;
  const [overHero, setOverHero] = useState(heroPage);
  // The homepage slider publishes the current slide's tone (data-tone) as it changes.
  const [heroTone, setHeroTone] = useState(pageHero?.tone);
  const menuRow = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  // The black strip's height, for banners that fill the phone screen under it (.phone-frame in globals.css).
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const observer = new ResizeObserver(() => document.documentElement.style.setProperty("--header-strip", `${el.offsetHeight}px`));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      const hero = heroPage ? document.getElementById(HERO_ELEMENT_ID) : null;
      const rowBottom = menuRow.current?.getBoundingClientRect().bottom ?? 0;
      setOverHero(!!hero && hero.getBoundingClientRect().bottom > rowBottom + 1);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [heroPage, pathname]);

  useEffect(() => {
    setHeroTone(pageHero?.tone);
    const hero = heroPage ? document.getElementById(HERO_ELEMENT_ID) : null;
    if (!hero) return;
    const read = () => setHeroTone((hero.dataset.tone as "dark" | "light" | undefined) ?? pageHero?.tone);
    read();
    const observer = new MutationObserver(read);
    observer.observe(hero, { attributes: true, attributeFilter: ["data-tone"] });
    return () => observer.disconnect();
  }, [heroPage, pathname, pageHero?.tone]);

  // A link in a menu was followed: close the menus.
  useEffect(() => {
    setActiveMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!activeMenu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActiveMenu(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeMenu]);

  const openItem = activeMenu ? nav.find((i) => i.slug === activeMenu && hasMenuPanel(i)) : undefined;
  const transparent = heroPage && overHero && !activeMenu && !searchOpen;
  // White menu text over dark artwork; light artwork keeps the usual dark text.
  const whiteText = transparent && heroTone === "dark";

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40">
      {/* Black strip: phone (left), announcement (centre), WhatsApp (+ Instagram, TikTok when shown) (right); stacked on phones. */}
      <div ref={strip} className="bg-ink text-xs tracking-wide text-white">
        <div className="container-site flex flex-wrap items-center justify-center gap-x-5 gap-y-1 py-2 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
          <PhoneLink className="order-2 sm:order-none sm:justify-self-start" />
          <AnnouncementTicker
            // Admin → Settings: one message per line.
            messages={(announcement ?? "").split(/\r?\n/).map((m) => m.trim()).filter(Boolean)}
            className="order-1 w-full sm:order-none sm:w-auto"
          />
          <SocialLinks className="order-3 sm:order-none sm:justify-self-end" />
        </div>
      </div>

      <div
        ref={menuRow}
        className={cn(
          "relative border-b transition-[background-color,color,box-shadow] duration-300",
          whiteText
            ? "border-transparent bg-transparent text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.25)]"
            : transparent
              ? "border-transparent bg-transparent text-ink"
              : ["bg-white text-ink", scrolled ? "border-line shadow-[0_1px_0_rgba(0,0,0,0.04)]" : "border-transparent"],
        )}
        onMouseLeave={() => setActiveMenu(null)}
      >
        {/* main row. Currency and the staff Admin link sit with the icons; Help is in the footer. */}
        {/* 48px tall on phones and tablets, 64px from lg (banners under the menu match: PageHeroBanner,
            HomeHeroSlider). The logo is always centred; from xl the departments sit on the left (below xl
            they don't fit beside a centred logo, so small laptops and tablets use the menu button). */}
        <div className="container-site relative flex h-12 items-center gap-4 lg:h-16">
          {/* mobile menu button */}
          <button
            type="button"
            className="xl:hidden"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <MenuIcon />
          </button>

          <Link
            href="/"
            aria-label="Urban Lane home"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-colors duration-300"
            style={{ color: whiteText ? "#fff" : LOGO_COLOUR }}
          >
            <Logo className="h-[21px] lg:h-[26px] min-[1700px]:h-8" />
          </Link>

          {/* desktop nav */}
          <nav className="hidden items-stretch gap-1 xl:flex">
            {nav.map((item) => (
              <div
                key={item.slug}
                className="flex items-center"
                onMouseEnter={() => setActiveMenu(hasMenuPanel(item) ? item.slug : null)}
                onFocus={() => setActiveMenu(hasMenuPanel(item) ? item.slug : null)}
              >
                <Link
                  href={item.href}
                  aria-expanded={hasMenuPanel(item) ? activeMenu === item.slug : undefined}
                  className={cn(
                    // tighter on 1280–1535px laptops so the seven entries end before the centred logo
                    "relative px-2 py-2 text-[13px] font-medium uppercase tracking-wide transition-colors 2xl:px-2.5 2xl:text-[15px]",
                    // a thin line under the entry whose menu is open
                    "after:absolute after:inset-x-2 after:bottom-0.5 2xl:after:inset-x-2.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300",
                    activeMenu === item.slug && "after:scale-x-100",
                    isRedNavItem(item.slug)
                      ? whiteText
                        ? "text-[#ff8f8f] hover:text-[#ffb3b3]"
                        : "text-sale hover:text-sale/80"
                      : whiteText
                        ? "text-white hover:text-white/75"
                        : "text-ink hover:text-ink-muted",
                  )}
                >
                  {item.name}
                </Link>
              </div>
            ))}
          </nav>

          {/* actions */}
          <div className="ml-auto flex items-center gap-3 lg:gap-4">
            {isStaff && (
              <Link
                href="/admin"
                className={cn(
                  "hidden text-xs uppercase tracking-wide lg:block",
                  whiteText ? "text-white/80 hover:text-white" : "text-ink-muted hover:text-ink",
                )}
              >
                Admin
              </Link>
            )}
            <div className="hidden lg:block">
              <CurrencySwitcher currencies={currencies} active={activeCurrency} light={whiteText} />
            </div>
            <button type="button" aria-label="Search" onClick={() => setSearchOpen((s) => !s)}>
              <SearchIcon />
            </button>
            <Link href={isAuthed ? "/account" : "/login"} aria-label="Account" className="hidden sm:block">
              <UserIcon />
            </Link>
            <Link href="/wishlist" aria-label="Wishlist" className="hidden sm:block">
              <HeartIcon />
            </Link>
            <Link href="/cart" aria-label="Cart" className="relative">
              <BagIcon />
              {cartCount > 0 && (
                <span
                  className={cn(
                    "absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-medium [text-shadow:none]",
                    whiteText ? "bg-white text-ink" : "bg-ink text-white",
                  )}
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* the open menu's panel (desktop), over a dimmed page; moving onto the dimmed page closes it */}
        {openItem && (
          <div className="absolute inset-x-0 top-full hidden xl:block">
            <MegaMenu key={openItem.slug} item={openItem} freeDeliveryOver={freeDeliveryOver} />
            <div aria-hidden className="h-screen animate-fade-in bg-black/25" onMouseEnter={() => setActiveMenu(null)} onClick={() => setActiveMenu(null)} />
          </div>
        )}

        {/* search bar */}
        {searchOpen && (
          <div className="border-t border-line bg-white text-ink [text-shadow:none]">
            <div className="container-site py-3">
              <SearchForm onDone={() => setSearchOpen(false)} />
            </div>
          </div>
        )}
      </div>

      {/* mobile drawer */}
      {mobileOpen && (
        <MobileMenu
          nav={nav}
          isAuthed={isAuthed}
          isStaff={isStaff}
          currencies={currencies}
          activeCurrency={activeCurrency}
          freeDeliveryOver={freeDeliveryOver}
          onClose={() => setMobileOpen(false)}
        />
      )}
    </header>
  );
}

function SearchForm({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) {
          router.push(`/search?q=${encodeURIComponent(q.trim())}`);
          onDone?.();
        }
      }}
      className="flex items-center gap-2"
    >
      <input
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search for products, brands…"
        className="input"
      />
      <button type="submit" className="btn-primary">
        Search
      </button>
    </form>
  );
}

/* ── icons ── */
const ico = "h-[22px] w-[22px]";
const MenuIcon = () => (
  <svg className={ico} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M3 6h18M3 12h18M3 18h18" />
  </svg>
);
const SearchIcon = () => (
  <svg className={ico} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4-4" />
  </svg>
);
const UserIcon = () => (
  <svg className={ico} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
  </svg>
);
// Symmetric heart (Lucide "heart", ISC licence); the same shape is used by WishlistButton.
const HeartIcon = () => (
  <svg className={ico} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </svg>
);
const BagIcon = () => (
  <svg className={ico} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M6 8h12l-1 12H7L6 8z" />
    <path d="M9 8V6a3 3 0 016 0v2" />
  </svg>
);
