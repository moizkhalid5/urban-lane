import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { playfair as serif } from "@/fonts";
import { GUIDES, featuredGuide, readMinutes } from "@/lib/guides/articles";
import { getSiteSettings } from "@/lib/settings";
import { PHOTO_QUALITY } from "@/lib/images";
import { pageMetadata, rupees } from "@/lib/seo/meta";
import { breadcrumbLd } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { plainGuideText } from "@/components/guides/GuideText";
import { Eyebrow, GuideCard } from "@/components/guides/Journal";

export const metadata: Metadata = pageMetadata({
  path: "/guides",
  title: "Journal & Buying Guides: UK Brands in Pakistan",
  description:
    "Guides for shopping UK brands in Pakistan: spotting original clothes and makeup, UK size conversions, winter jackets for Pakistan's weather and how to buy.",
});

const dateLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** The journal's front page: the featured article large, then the others as cards (lib/guides/articles.ts). */
export default async function GuidesPage() {
  const settings = await getSiteSettings();
  const flat = rupees(settings.flatShippingCents);
  const freeOver = settings.freeShippingThresholdCents != null ? rupees(settings.freeShippingThresholdCents) : "";
  const summary = (text: string) => plainGuideText(text, flat, freeOver);
  const featured = featuredGuide(new Date());
  const rest = GUIDES.filter((g) => g.slug !== featured.slug);

  return (
    <div className={serif.variable}>
      <JsonLd data={breadcrumbLd([{ name: "Home", href: "/" }, { name: "Guides", href: "/guides" }])} />

      <header className="container-site pb-8 pt-10 text-center md:pb-12 md:pt-16">
        <Eyebrow>The Urban Lane Journal</Eyebrow>
        <h1 className="journal-serif mx-auto mt-4 max-w-3xl text-[34px] leading-[1.08] md:text-6xl">Buying guides for UK brands in Pakistan</h1>
        <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-ink-soft md:text-[17px]">
          Straight answers before you buy: how to tell originals from copies, which size to order, what to wear for the weather, and how buying UK
          brands in Pakistan works.
        </p>
        <nav aria-label="Guides by topic" className="mt-7 flex flex-wrap justify-center gap-2">
          {GUIDES.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="rounded-full border border-line px-4 py-1.5 text-[13px] text-ink-soft transition-colors hover:border-ink hover:text-ink"
            >
              {g.topic}
            </Link>
          ))}
        </nav>
      </header>

      <section aria-label="Featured guide" className="container-site">
        <Link href={`/guides/${featured.slug}`} className="group grid overflow-hidden rounded-2xl bg-paper lg:grid-cols-12">
          <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:col-span-7 lg:aspect-auto lg:min-h-[500px]">
            <Image
              src={featured.cover.src}
              alt={featured.cover.alt}
              fill
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
              quality={PHOTO_QUALITY}
              className="object-cover transition-transform duration-700 ease-premium group-hover:scale-[1.03]"
              style={featured.cover.position ? { objectPosition: featured.cover.position } : undefined}
            />
          </div>
          <div className="flex flex-col justify-center px-6 py-8 md:px-10 md:py-12 lg:col-span-5 lg:px-14">
            <Eyebrow>
              Featured <span aria-hidden>·</span> {featured.topic}
            </Eyebrow>
            <h2 className="journal-serif mt-4 text-[30px] leading-[1.12] md:text-[40px]">{featured.title}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-soft md:text-base">{summary(featured.summary)}</p>
            <p className="mt-6 text-[12px] uppercase tracking-[0.14em] text-ink-muted">
              {readMinutes(featured)} min read <span aria-hidden>·</span> Updated {dateLabel(featured.updated)}
            </p>
            <span className="mt-7 inline-flex items-center gap-2 text-sm font-medium uppercase tracking-wide text-ink">
              Read the guide
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </div>
        </Link>
      </section>

      <section className="container-site mt-14 md:mt-20">
        <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
          <h2 className="journal-serif text-[28px] leading-tight md:text-4xl">More from the journal</h2>
          <span className="shrink-0 text-sm text-ink-muted">{GUIDES.length} guides</span>
        </div>
        <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
          {rest.map((g) => (
            <GuideCard key={g.slug} guide={g} summary={summary(g.summary)} sizes="(min-width: 1280px) 23vw, (min-width: 640px) 46vw, 100vw" />
          ))}
        </div>
      </section>

      <section className="container-site my-16 md:my-24">
        <div className="grid items-center gap-6 rounded-2xl bg-ink px-6 py-10 text-white md:grid-cols-2 md:px-14 md:py-14">
          <div>
            <h2 className="journal-serif text-[28px] leading-tight text-white md:text-4xl">Still deciding?</h2>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/75">
              Pay cash on delivery anywhere in Pakistan, and if something isn&apos;t right, returns are free within 14 days of delivery.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link href="/brands" className="btn bg-white text-ink hover:bg-line">
              Shop by brand
            </Link>
            <Link href="/faq" className="btn border-white/60 text-white hover:border-white hover:bg-white/10">
              Read the FAQ
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
