import { prisma } from "@/lib/prisma";
import { APP_URL } from "@/lib/site";
import { getSiteSettings } from "@/lib/settings";
import { rupees } from "@/lib/seo/meta";
import { categoryLabel } from "@/lib/seo/copy";
import { brandProductCounts, indexableCategoryIds } from "@/lib/seo/indexing";
import { GUIDES } from "@/lib/guides/articles";
import { plainGuideText } from "@/components/guides/GuideText";
import { FACEBOOK_URL, INSTAGRAM_URL, PINTEREST_URL, STORE_PHONE, TIKTOK_URL, X_URL, YOUTUBE_URL } from "@/components/layout/SocialContact";

// Built from the live catalogue and settings on each request (cached by browsers and CDNs for an hour).
export const dynamic = "force-dynamic";

/**
 * /llms.txt (llmstxt.org): a plain summary of the shop for AI assistants (ChatGPT, Claude, Perplexity,
 * Copilot, Gemini) and the crawlers that feed them. It says who the shop is, what it sells, the facts
 * shoppers ask about (payment, delivery, returns), and links to the pages worth reading, so an assistant
 * can answer "where can I buy original Next clothes in Pakistan?" with correct details and links.
 * Every figure comes from the live catalogue and Admin → Settings, so it never goes stale.
 */
export async function GET() {
  const settings = await getSiteSettings();
  const flat = rupees(settings.flatShippingCents);
  const freeOver = settings.freeShippingThresholdCents != null ? rupees(settings.freeShippingThresholdCents) : null;

  let total = 0;
  let departments: string[] = [];
  let sections: string[] = [];
  let brands: string[] = [];
  try {
    const [count, categories, indexable, brandRows, counts] = await Promise.all([
      prisma.product.count({ where: { status: "ACTIVE" } }),
      prisma.category.findMany({
        where: { isActive: true },
        select: { id: true, slug: true, name: true, level: true, parentId: true },
        orderBy: [{ level: "asc" }, { position: "asc" }],
      }),
      indexableCategoryIds(),
      prisma.brand.findMany({ select: { id: true, slug: true, name: true }, orderBy: { name: "asc" } }),
      brandProductCounts(),
    ]);
    total = count;
    const byId = new Map(categories.map((c) => [c.id, c]));
    const pathOf = (c: (typeof categories)[number]): string[] => {
      const names = [c.name];
      let p = c.parentId ? byId.get(c.parentId) : undefined;
      while (p) {
        names.unshift(p.name);
        p = p.parentId ? byId.get(p.parentId) : undefined;
      }
      return names;
    };
    const live = categories.filter((c) => indexable.has(c.id));
    departments = live.filter((c) => c.level === 0).map((c) => `- [${c.name}](${APP_URL}/collections/${c.slug})`);
    sections = live.filter((c) => c.level > 0).map((c) => `- [${categoryLabel(pathOf(c))}](${APP_URL}/collections/${c.slug})`);
    brands = brandRows
      .filter((b) => counts.get(b.id))
      .sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0))
      .map((b) => `- [${b.name}](${APP_URL}/brands/${b.slug}): ${counts.get(b.id)} product${counts.get(b.id) === 1 ? "" : "s"}`);
  } catch {
    // Database unavailable: the facts and links below still stand.
  }

  const delivery = freeOver
    ? `Standard delivery anywhere in Pakistan takes 3–5 working days and costs ${flat} per order; it's free on orders over ${freeOver}.`
    : `Standard delivery anywhere in Pakistan takes 3–5 working days and costs ${flat} per order.`;

  const lines = [
    "# Urban Lane",
    "",
    "> Urban Lane (urbanlane.uk) is an online shop in Pakistan selling original, brand-new clothing and makeup from UK high-street brands such as Next, H&M, Marks & Spencer, River Island, Tu, New Look, Burton and Debenhams, and makeup from Maybelline, L'Oréal, NYX, Rimmel and Max Factor. Prices are in Pakistani rupees, with cash on delivery across Pakistan.",
    "",
    "## Key facts",
    "",
    `- What: original UK high-street brands for women, men, kids and beauty${total ? ` (${total} products listed)` : ""}. Every product is the brand's own, new with its labels. Where the UK price is known, the product page shows it next to ours.`,
    "- Where: delivers anywhere in Pakistan. The stock is already in Pakistan, so there are no customs charges for the customer.",
    `- Delivery: ${delivery} Orders are processed Monday to Saturday, except public holidays.`,
    "- Payment: cash on delivery, Easypaisa or JazzCash.",
    "- Returns: free within 14 days of delivery, for unworn items with tags attached and in their original packaging.",
    "- Sizes: UK sizes; each product page shows the brand's own size chart.",
    `- Contact: phone and WhatsApp ${STORE_PHONE}; ${APP_URL}/contact`,
    "- Wholesale: stock is also sold in bulk to shops across Pakistan.",
    `- Official profiles: Instagram ${INSTAGRAM_URL.split("?")[0]} · Facebook ${FACEBOOK_URL} · TikTok ${TIKTOK_URL.split("?")[0]} · YouTube ${YOUTUBE_URL} · Pinterest ${PINTEREST_URL} · X ${X_URL}`,
    "",
    "## Shop",
    "",
    `- [Homepage](${APP_URL})`,
    ...departments,
    `- [All brands](${APP_URL}/brands)`,
    `- [Offers](${APP_URL}/offers)`,
    "",
    "## Buying guides",
    "",
    ...GUIDES.map((g) => `- [${g.title}](${APP_URL}/guides/${g.slug}): ${plainGuideText(g.summary, flat, freeOver ?? flat)}`),
    "",
    "## Help and policies",
    "",
    `- [About Urban Lane](${APP_URL}/about)`,
    `- [FAQ](${APP_URL}/faq)`,
    `- [Delivery](${APP_URL}/shipping-policy)`,
    `- [Returns and refunds](${APP_URL}/returns)`,
    `- [Contact](${APP_URL}/contact)`,
    `- [Wholesale](${APP_URL}/wholesale)`,
    "",
    ...(brands.length ? ["## Brands", "", ...brands, ""] : []),
    ...(sections.length ? ["## Optional", "", "Every collection page:", "", ...sections, ""] : []),
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
