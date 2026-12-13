import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/guides/articles";
import { getSiteSettings } from "@/lib/settings";
import { pageMetadata, rupees } from "@/lib/seo/meta";
import { breadcrumbLd } from "@/lib/seo/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { plainGuideText } from "@/components/guides/GuideText";

export const metadata: Metadata = pageMetadata({
  path: "/guides",
  title: "Buying Guides: UK Brands in Pakistan",
  description:
    "Guides for shopping UK brands in Pakistan: spotting original clothes and makeup, UK size conversions, winter jackets for Pakistan's weather and how to buy.",
});

/** The list of buying guides (lib/guides/articles.ts). */
export default async function GuidesPage() {
  const settings = await getSiteSettings();
  const flat = rupees(settings.flatShippingCents);
  const freeOver = settings.freeShippingThresholdCents != null ? rupees(settings.freeShippingThresholdCents) : "";
  return (
    <div className="container-site py-12">
      <JsonLd data={breadcrumbLd([{ name: "Home", href: "/" }, { name: "Guides", href: "/guides" }])} />
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-medium md:text-4xl">Buying guides</h1>
        <p className="mt-3 text-ink-muted">Straight answers for shopping UK brands in Pakistan.</p>
        <ul className="mt-10 divide-y divide-line border-y border-line">
          {GUIDES.map((g) => (
            <li key={g.slug} className="py-6">
              <h2 className="text-xl font-medium">
                <Link href={`/guides/${g.slug}`} className="hover:underline hover:underline-offset-4">
                  {g.title}
                </Link>
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{plainGuideText(g.summary, flat, freeOver)}</p>
              <Link href={`/guides/${g.slug}`} className="mt-3 inline-block text-sm font-medium underline underline-offset-4">
                Read the guide
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
