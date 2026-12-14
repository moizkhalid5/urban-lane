import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { playfair as serif } from "@/fonts";
import { guideBySlug, nextGuides, readMinutes, sectionAnchor, type GuideSection } from "@/lib/guides/articles";
import { getSiteSettings } from "@/lib/settings";
import { getActiveCurrency } from "@/lib/currency.server";
import { listProducts } from "@/lib/queries/products";
import { APP_URL } from "@/lib/site";
import { pageMetadata, rupees } from "@/lib/seo/meta";
import { articleLd, breadcrumbLd, faqLd } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ScrollRail } from "@/components/ui/ScrollRail";
import { ProductCard } from "@/components/product/ProductCard";
import { GuideText, plainGuideText } from "@/components/guides/GuideText";
import { Eyebrow, GuideCard, GuideFigure, ShareLinks } from "@/components/guides/Journal";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) return { title: "Guide" };
  return pageMetadata({
    path: `/guides/${g.slug}`,
    title: g.metaTitle,
    description: g.description,
    image: g.cover.share ? { url: g.cover.share, width: 1200, height: 630, alt: g.cover.alt } : undefined,
    article: { modified: g.updated, section: g.topic },
  });
}

const dateLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "Label: rest" points: the label in bold, but only when every point in the list has one (else none do). */
const LABELLED = /^([^:[\]]{2,70}):\s([\s\S]+)$/;

const QUESTIONS = "questions-and-answers";

/**
 * One buying guide (lib/guides/articles.ts), laid out like a magazine article: the short answer first, then
 * the detail with photos, then questions and answers, all in the page's HTML (nothing hidden behind clicks),
 * with Article, FAQ and breadcrumb data. Under it: the shop's own products and three more guides.
 */
export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) notFound();

  const [settings, currency, picks] = await Promise.all([
    getSiteSettings(),
    getActiveCurrency(),
    listProducts({ ...g.products.filter, inStockOnly: true, pageSize: 10 }),
  ]);
  const flat = rupees(settings.flatShippingCents);
  const freeOver = settings.freeShippingThresholdCents != null ? rupees(settings.freeShippingThresholdCents) : "";
  const text = (t: string) => <GuideText text={t} flat={flat} freeOver={freeOver} />;
  const path = `/guides/${g.slug}`;
  const contents = [...g.sections.map((s) => ({ name: s.heading, id: sectionAnchor(s.heading) })), { name: "Questions and answers", id: QUESTIONS }];

  const list = (s: GuideSection) => {
    const items = s.list ?? [];
    const labelled = items.length > 1 && items.every((li) => LABELLED.test(li));
    return (
      <ul className="space-y-3">
        {items.map((li, i) => {
          const m = labelled ? li.match(LABELLED) : null;
          return (
            <li key={i} className="relative pl-6 before:absolute before:left-1 before:top-[0.72em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-ink/70">
              {m ? (
                <>
                  <strong className="font-semibold text-ink">{m[1]}:</strong> {text(m[2])}
                </>
              ) : (
                text(li)
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className={serif.variable}>
      <JsonLd data={breadcrumbLd([{ name: "Home", href: "/" }, { name: "Guides", href: "/guides" }, { name: g.title, href: path }])} />
      <JsonLd data={articleLd({ path, title: g.title, description: g.description, updated: g.updated, image: g.cover.src })} />
      <JsonLd data={faqLd(g.faqs.map((f) => ({ q: f.q, a: plainGuideText(f.a, flat, freeOver) })))} />

      <div className="container-site pt-6">
        <Breadcrumbs items={[{ name: "Guides", href: "/guides" }, { name: g.title, href: path }]} />
      </div>

      <header className="container-site pt-8 text-center md:pt-12">
        <div className="mx-auto max-w-4xl">
          <Eyebrow>
            <Link href="/guides" className="hover:text-ink">
              The Journal
            </Link>{" "}
            <span aria-hidden>·</span> {g.topic}
          </Eyebrow>
          <h1 className="journal-serif mt-4 text-[32px] leading-[1.1] md:text-5xl lg:text-[56px]">{g.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-soft md:text-lg">{g.description}</p>
          <p className="mt-6 text-[12px] uppercase tracking-[0.14em] text-ink-muted">
            By Urban Lane <span aria-hidden>·</span> Updated <time dateTime={g.updated}>{dateLabel(g.updated)}</time> <span aria-hidden>·</span>{" "}
            {readMinutes(g)} min read
          </p>
        </div>
      </header>

      <div className="container-site mt-8 md:mt-12">
        <GuideFigure photo={g.cover} priority sizes="(min-width: 1280px) 1152px, 100vw" frame="aspect-[4/3] sm:aspect-[16/9]" className="mx-auto max-w-6xl" />
      </div>

      <div className="container-site mt-10 md:mt-16">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[210px_minmax(0,700px)_210px] xl:justify-between">
          <aside className="hidden lg:block">
            <nav aria-label="In this guide" className="sticky top-28">
              <Eyebrow>In this guide</Eyebrow>
              <ol className="mt-4 space-y-1 border-l border-line text-[13px] leading-snug">
                {contents.map((c) => (
                  <li key={c.id}>
                    <a href={`#${c.id}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-ink-soft transition-colors hover:border-ink hover:text-ink">
                      {c.name}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <article className="min-w-0">
            <details className="group mb-10 rounded-xl border border-line lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
                In this guide
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="transition-transform group-open:rotate-180">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <ol className="space-y-2.5 border-t border-line px-4 py-3 text-sm text-ink-soft">
                {contents.map((c) => (
                  <li key={c.id}>
                    <a href={`#${c.id}`} className="hover:text-ink">
                      {c.name}
                    </a>
                  </li>
                ))}
              </ol>
            </details>

            <div className="rounded-2xl bg-paper px-6 py-7 md:px-9 md:py-9">
              <Eyebrow>The short answer</Eyebrow>
              <p className="journal-serif mt-3 text-xl leading-[1.55] text-ink md:text-[23px] [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-4">
                {text(g.summary)}
              </p>
            </div>

            <div className="text-base leading-[1.75] text-ink-soft md:text-[17px] [&_a:hover]:text-ink [&_a]:text-ink [&_a]:underline [&_a]:decoration-ink/30 [&_a]:underline-offset-[3px]">
              {g.sections.map((s) => (
                <section key={s.heading} id={sectionAnchor(s.heading)} className="mt-12 scroll-mt-28 md:mt-16">
                  <h2 className="journal-serif text-[26px] leading-tight md:text-[32px]">{s.heading}</h2>
                  <div className="mt-4 space-y-4">
                    {s.paragraphs?.map((p, i) => <p key={i}>{text(p)}</p>)}
                    {s.list && list(s)}
                    {s.table && (
                      <div className="overflow-x-auto rounded-xl border border-line">
                        <table className="w-full text-left text-[15px]">
                          <thead className="bg-paper text-[12px] uppercase tracking-[0.12em] text-ink-muted">
                            <tr>
                              {s.table.head.map((h) => (
                                <th key={h} scope="col" className="px-4 py-3 font-medium">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-line">
                            {s.table.rows.map((row, i) => (
                              <tr key={i}>
                                {row.map((cell, j) =>
                                  j === 0 ? (
                                    <th key={j} scope="row" className="px-4 py-2.5 font-medium text-ink">
                                      {cell}
                                    </th>
                                  ) : (
                                    <td key={j} className="px-4 py-2.5">
                                      {cell}
                                    </td>
                                  ),
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                  {s.photo && <GuideFigure photo={s.photo} sizes="(min-width: 1024px) 700px, 100vw" className="mt-8" />}
                </section>
              ))}

              <section id={QUESTIONS} className="mt-14 scroll-mt-28 md:mt-16">
                <h2 className="journal-serif text-[26px] leading-tight md:text-[32px]">Questions and answers</h2>
                <dl className="mt-6 space-y-3">
                  {g.faqs.map((f) => (
                    <div key={f.q} className="rounded-xl border border-line px-5 py-4 md:px-6 md:py-5">
                      <dt className="font-medium leading-snug text-ink">{f.q}</dt>
                      <dd className="mt-2 text-[15px] leading-relaxed md:text-base">{text(f.a)}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>

            <div className="mt-12 flex flex-col gap-6 border-t border-line pt-8">
              <div className="flex flex-wrap gap-2">
                {g.shop.map((s, i) => (
                  // the first shop link is the main next step; the others are outlined so the row stays light
                  <Link key={s.href} href={s.href} className={i === 0 ? "btn-primary" : "btn-secondary"}>
                    {s.name}
                  </Link>
                ))}
              </div>
              <ShareLinks title={g.title} url={`${APP_URL}${path}`} />
            </div>
          </article>
        </div>
      </div>

      {picks.products.length >= 4 && (
        <section className="mt-16 bg-paper py-12 md:mt-24 md:py-16">
          <div className="container-site">
            <div className="flex items-end justify-between gap-4">
              <div>
                <Eyebrow>Shop the guide</Eyebrow>
                <h2 className="journal-serif mt-2 text-[28px] leading-tight md:text-4xl">{g.products.heading}</h2>
              </div>
              <Link href={g.products.href} className="shrink-0 text-sm font-medium underline underline-offset-4 hover:text-ink-muted">
                Shop all
              </Link>
            </div>
            <div className="mt-8">
              <ScrollRail label="products" itemClassName="w-[46%] sm:w-[31%] lg:w-[23%] xl:w-[18.6%]">
                {picks.products.map((p) => (
                  <ProductCard key={p.id} product={p} currency={currency} />
                ))}
              </ScrollRail>
            </div>
          </div>
        </section>
      )}

      <section className="container-site my-16 md:my-24">
        <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
          <h2 className="journal-serif text-[28px] leading-tight md:text-4xl">Keep reading</h2>
          <Link href="/guides" className="shrink-0 text-sm font-medium underline underline-offset-4 hover:text-ink-muted">
            All guides
          </Link>
        </div>
        <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {nextGuides(g.slug).map((o) => (
            <GuideCard key={o.slug} guide={o} summary={plainGuideText(o.summary, flat, freeOver)} sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw" />
          ))}
        </div>
      </section>
    </div>
  );
}
