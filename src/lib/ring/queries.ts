import { prisma } from "@/lib/prisma";
import { ukComparisonsFor, type UkComparison } from "@/lib/pricing/uk-price";
import { compareSizes, normalizeSize } from "@/lib/sizes";
import { categoryLabel } from "@/lib/seo/copy";
import { getRingSettings, RING_MIN } from "./db";

/** One product in the homepage ring. Everything comes live from the product; nothing is copied into the ring. */
export type RingProduct = {
  id: string;
  href: string;
  name: string;
  category: string | null;
  tagline: string | null;
  image: string;
  priceCents: number;
  compareAtCents: number | null;
  uk: UkComparison | null;
  features: string[];
  colours: { name: string; hex: string | null }[];
  sizes: { label: string; inStock: boolean }[];
};

export type HomepageRing = { eyebrow: string; heading: string; items: RingProduct[] };

/** How many products the ring shows when fewer than 3 are chosen in Admin → Homepage ring. */
const FALLBACK_COUNT = 10;

const productSelect = {
  id: true,
  slug: true,
  title: true,
  description: true,
  details: true,
  priceCents: true,
  compareAtCents: true,
  images: { orderBy: { position: "asc" as const }, select: { url: true } },
  variants: { where: { isActive: true }, orderBy: { position: "asc" as const }, select: { size: true, color: true, colorHex: true, stock: true } },
  categories: { select: { category: { select: { id: true, isVirtual: true, level: true } } } },
};

/** The first sentence of the description, as a short line under the name. */
function tagline(description: string | null): string | null {
  const text = (description ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return null;
  const first = text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? text;
  if (first.length <= 130) return first;
  return `${first.slice(0, 127).replace(/\s+\S*$/, "")}…`;
}

/** Up to 3 lines from the product's Details, leaving out the ones the card already shows (brand, sizes, colour, code). */
function features(details: string | null): string[] {
  return (details ?? "")
    .split("\n")
    .map((l) => l.trim().replace(/^[-•]\s*/, ""))
    .filter((l) => l && !/^(brand|sizes?|colou?rs?|code|sku|product code)\s*:/i.test(l))
    .slice(0, 3);
}

/**
 * The ring for the homepage: the products chosen in Admin → Homepage ring that are on sale (status ACTIVE) and
 * have a photo, in order. With fewer than 3 of those, the first 10 products on sale that have a photo (newest
 * first). Null (section hidden) when there still aren't 3, or if anything goes wrong.
 */
export async function getHomepageRing(): Promise<HomepageRing | null> {
  try {
    const settings = await getRingSettings();
    const chosen = settings.items.length
      ? await prisma.product.findMany({ where: { id: { in: settings.items.map((e) => e.productId) }, status: "ACTIVE" }, select: productSelect })
      : [];
    let picks = settings.items
      .map((e) => {
        const p = chosen.find((c) => c.id === e.productId);
        const image = e.image ?? p?.images[0]?.url;
        return p && image ? { p, image } : null;
      })
      .filter((x) => x !== null);
    if (picks.length < RING_MIN) {
      const latest = await prisma.product.findMany({
        where: { status: "ACTIVE", images: { some: {} } },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        take: FALLBACK_COUNT,
        select: productSelect,
      });
      picks = latest.map((p) => ({ p, image: p.images[0].url }));
    }
    if (picks.length < RING_MIN) return null;

    // Category names for the cards: the most specific category, named with its parents ("Men's Formal Shirts")
    const tree = await prisma.category.findMany({ select: { id: true, name: true, parentId: true } });
    const byId = new Map(tree.map((c) => [c.id, c]));
    const pathOf = (id: string) => {
      const names: string[] = [];
      for (let c = byId.get(id); c && names.length < 6; c = c.parentId ? byId.get(c.parentId) : undefined) names.unshift(c.name);
      return names;
    };
    const uk = await ukComparisonsFor(picks.map((x) => x.p));

    const items = picks.map(({ p, image }) => {
      const deepest = p.categories.map((c) => c.category).filter((c) => !c.isVirtual).sort((a, b) => b.level - a.level)[0];
      const sizes = new Map<string, boolean>();
      const colours = new Map<string, string | null>();
      for (const v of p.variants) {
        if (v.size) {
          const label = normalizeSize(v.size);
          sizes.set(label, (sizes.get(label) ?? false) || v.stock > 0);
        }
        if (v.color && !colours.has(v.color.trim())) colours.set(v.color.trim(), v.colorHex || null);
      }
      return {
        id: p.id,
        href: `/products/${p.slug}`,
        name: p.title,
        category: deepest ? categoryLabel(pathOf(deepest.id)) || null : null,
        tagline: tagline(p.description),
        image,
        priceCents: p.priceCents,
        compareAtCents: p.compareAtCents,
        uk: uk.get(p.id) ?? null,
        features: features(p.details),
        colours: [...colours].slice(0, 8).map(([name, hex]) => ({ name, hex })),
        sizes: [...sizes].sort(([a], [b]) => compareSizes(a, b)).map(([label, inStock]) => ({ label, inStock })),
      };
    });
    return { eyebrow: settings.eyebrow, heading: settings.heading, items };
  } catch (err) {
    console.error("[ring] Couldn't load the homepage ring.", err);
    return null;
  }
}
