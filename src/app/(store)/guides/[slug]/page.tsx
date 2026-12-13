import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, guideBySlug } from "@/lib/guides/articles";
import { getSiteSettings } from "@/lib/settings";
import { pageMetadata, rupees } from "@/lib/seo/meta";
import { articleLd, breadcrumbLd, faqLd } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { GuideText, plainGuideText } from "@/components/guides/GuideText";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) return { title: "Guide" };
  return pageMetadata({ path: `/guides/${g.slug}`, title: g.metaTitle, description: g.description });
}

const dateLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/**
 * One buying guide (lib/guides/articles.ts): the short answer first, then the detail, then questions and
 * answers, all in the page's HTML (nothing hidden behind clicks), with Article, FAQ and breadcrumb data.
 */
export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) notFound();

  const settings = await getSiteSettings();
  const flat = rupees(settings.flatShippingCents);
  const freeOver = settings.freeShippingThresholdCents != null ? rupees(settings.freeShippingThresholdCents) : "";
  const text = (t: string) => <GuideText text={t} flat={flat} freeOver={freeOver} />;
  const path = `/guides/${g.slug}`;
  const others = GUIDES.filter((x) => x.slug !== g.slug);

  return (
    <div className="container-site py-8">
      <Breadcrumbs items={[{ name: "Guides", href: "/guides" }, { name: g.title, href: path }]} />
      <JsonLd data={breadcrumbLd([{ name: "Home", href: "/" }, { name: "Guides", href: "/guides" }, { name: g.title, href: path }])} />
      <JsonLd data={articleLd({ path, title: g.title, description: g.description, updated: g.updated })} />
      <JsonLd data={faqLd(g.faqs.map((f) => ({ q: f.q, a: plainGuideText(f.a, flat, freeOver) })))} />

      <article className="mx-auto mt-6 max-w-3xl">
        <h1 className="text-3xl font-medium md:text-4xl">{g.title}</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Urban Lane buying guide · Updated <time dateTime={g.updated}>{dateLabel(g.updated)}</time>
        </p>

        <p className="mt-6 border-l-2 border-ink pl-4 text-[17px] leading-relaxed">{text(g.summary)}</p>

        <div className="mt-8 space-y-4 text-[15px] leading-relaxed text-ink-soft [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:text-ink">
          {g.sections.map((s) => (
            <section key={s.heading} className="space-y-3">
              <h2>{s.heading}</h2>
              {s.paragraphs?.map((p, i) => <p key={i}>{text(p)}</p>)}
              {s.list && (
                <ul className="list-disc space-y-2 pl-5">
                  {s.list.map((li, i) => (
                    <li key={i}>{text(li)}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="space-y-3">
            <h2>Questions and answers</h2>
            <dl className="divide-y divide-line border-y border-line">
              {g.faqs.map((f) => (
                <div key={f.q} className="py-4">
                  <dt className="font-medium text-ink">{f.q}</dt>
                  <dd className="mt-1.5">{text(f.a)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {g.shop.map((s) => (
            <Link key={s.href} href={s.href} className="btn-primary">
              {s.name}
            </Link>
          ))}
        </div>

        {others.length > 0 && (
          <aside className="mt-14 border-t border-line pt-8">
            <h2 className="text-lg font-medium">More guides</h2>
            <ul className="mt-3 space-y-2 text-[15px]">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/guides/${o.slug}`} className="underline underline-offset-4 hover:text-ink-muted">
                    {o.title}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </article>
    </div>
  );
}
