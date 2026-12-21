import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { normalizeSize } from "@/lib/sizes";
import { AGE_BANDS, sizesMatchAges } from "@/lib/kids-age";

export type NavChild = { name: string; slug: string; href: string; image: string | null };
export type NavColumn = {
  name: string;
  slug: string;
  href: string;
  /** a photo of a product from this category (the category's own image when the admin set one) */
  image: string | null;
  description: string | null;
  children: NavChild[];
};
/** A quick link in the menu: a size, an age, a brand. */
export type NavLink = { label: string; href: string };
export type NavBrand = { name: string; slug: string; href: string };
export type NavItem = {
  name: string;
  slug: string;
  href: string;
  isVirtual: boolean;
  columns: NavColumn[];
  /** the department's photo (phone menu tiles) */
  image?: string | null;
  /** products in stock in this department ("1,389 styles") */
  count?: number;
  /** "Shop your size" (letter sizes) or, for Kids, "Shop by age" */
  sizes?: NavLink[];
  sizesTitle?: string;
  /** the department's biggest brands */
  labels?: NavLink[];
  /** the Brands entry: every brand with something in stock, A to Z */
  brands?: NavBrand[];
};

const collectionHref = (slug: string) => `/collections/${slug}`;

/** Letter sizes offered as "Shop your size", in wearing order. */
const LETTER_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const INTIMATE = /lingerie|underwear|nightwear|loungewear|pyjama|socks|bras|knickers|briefs|boxers|trunks|swim/;
/** The same, for products not filed under such a category. */
const INTIMATE_TITLE = /\b(bras?|briefs|knickers|thongs?|boxers|trunks|socks|pyjamas?|lingerie|underwear|nightwear|swim\w*)\b/i;
/** Words that say nothing about what a product is. */
const NAME_STOP = new Set(["and", "the", "other", "for", "with", "set", "sets", "fit", "yrs", "all"]);
/** Singular, lower-case words: "Polo's" → "polo", "Dresses" → "dress", "Hoodies" → "hoodie", "T-Shirts" → "tshirt". */
const stem = (w: string) => w.replace(/'s$/, "").replace(/sses$/, "ss").replace(/ies$/, "ie").replace(/([^s])s$/, "$1");
const wordsOf = (s: string) =>
  s
    .toLowerCase()
    .replace(/t-shirt/g, "tshirt")
    .split(/[^a-z']+/)
    .map((w) => stem(w.replace(/^'+|'+$/g, "")))
    .filter((w) => w.length > 2);
const nameKeys = (name: string) => wordsOf(name).filter((w) => !NAME_STOP.has(w));
const titleKeys = (title: string) => wordsOf(title);
/** How many brands a department lists under "Top labels". */
const TOP_LABELS = 8;

type MenuProduct = {
  id: string;
  title: string;
  image: string;
  brand: { name: string; slug: string } | null;
  sizes: string[];
  categoryIds: string[];
  isOutlet: boolean;
};

/**
 * Build the top navigation (root categories → level-1 columns → level-2 links)
 * plus a synthetic "Brands" entry. Sub-categories without products are left out.
 * Each category gets a photo for the menu: the category's own image if the admin set one, otherwise the
 * main photo of one of its products (featured first, then best-selling, then newest; in stock only),
 * picking a different product for each category of a department where it can.
 * Cached and revalidated by tag "nav".
 */
export const getNavTree = unstable_cache(
  async (): Promise<NavItem[]> => {
    const [categories, rows, brandRows] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { position: "asc" },
        select: { id: true, name: true, slug: true, parentId: true, level: true, showInNav: true, isVirtual: true, image: true, description: true },
      }),
      prisma.product.findMany({
        where: { status: "ACTIVE" },
        orderBy: [{ isFeatured: "desc" }, { salesCount: "desc" }, { createdAt: "desc" }, { id: "asc" }],
        select: {
          id: true,
          title: true,
          isOutlet: true,
          brand: { select: { name: true, slug: true } },
          images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
          categories: { select: { categoryId: true } },
          variants: { where: { isActive: true }, select: { size: true, stock: true } },
        },
      }),
      prisma.brand.findMany({
        where: { products: { some: { status: "ACTIVE" } } },
        orderBy: { name: "asc" },
        select: { name: true, slug: true },
      }),
    ]);

    // Ancestors of every category, so a product counts towards its category's parents too.
    const parentOf = new Map(categories.map((c) => [c.id, c.parentId]));
    const withAncestors = (ids: string[]) => {
      const out = new Set<string>();
      for (const start of ids) for (let id: string | null | undefined = start; id && !out.has(id); id = parentOf.get(id)) out.add(id);
      return out;
    };

    // Products by category (including sub-categories); every active product counts towards "non-empty".
    const productsIn = new Map<string, MenuProduct[]>();
    const nonEmpty = new Set<string>();
    const outlet: MenuProduct[] = [];
    for (const r of rows) {
      const ids = withAncestors(r.categories.map((c) => c.categoryId));
      ids.forEach((id) => nonEmpty.add(id));
      const inStock = r.variants.some((v) => v.stock > 0);
      if (!inStock) continue;
      const p: MenuProduct = {
        id: r.id,
        title: r.title,
        image: r.images[0]?.url ?? "",
        brand: r.brand,
        sizes: r.variants.filter((v) => v.stock > 0 && v.size).map((v) => v.size!),
        categoryIds: [...ids],
        isOutlet: r.isOutlet,
      };
      if (p.isOutlet) outlet.push(p);
      for (const id of ids) {
        const list = productsIn.get(id);
        if (list) list.push(p);
        else productsIn.set(id, [p]);
      }
    }

    // Underwear, lingerie and nightwear aren't used as a department's main photo (the phone menu's tiles).
    const intimate = new Set(categories.filter((c) => INTIMATE.test(c.slug)).map((c) => c.id));
    // In-stock products with a photo, per category (including sub-categories).
    const photoPool = (id: string) => (productsIn.get(id) ?? []).filter((p) => p.image);
    // The menu only lists a category it can show truthfully: one with something in stock and a photo of it
    // (or a photo the admin set). Sold-out categories drop out of the menu and come back when restocked.
    const shownIn = (id: string) =>
      categories.filter((c) => c.parentId === id && c.showInNav && nonEmpty.has(c.id) && (!!c.image || photoPool(c.id).length > 0));

    const items: NavItem[] = categories
      .filter((c) => c.level === 0 && c.showInNav)
      .map((root) => {
        const products = root.isVirtual && root.slug === "outlet" ? outlet : (productsIn.get(root.id) ?? []);
        // One photo per category, always of a product in that category: products whose name matches the
        // category ("Sunglasses" → "… aviator sunglasses") first, so a product filed in the wrong place isn't
        // its picture; then a product not already shown elsewhere in this department.
        const used = new Set<string>();
        // A group with sub-categories (Tops) may use any of its products rather than repeat a sub-category's
        // photo: they are filed under a more exact sub-category, so they are tops whatever their name says.
        const photo = (cat: { id: string; name: string; image: string | null }, isGroup = false) => {
          if (cat.image) return cat.image;
          const pool = photoPool(cat.id);
          const keys = nameKeys(cat.name);
          const matches = pool.filter((p) => keys.length > 0 && titleKeys(p.title).some((w) => keys.includes(w)));
          const pick =
            matches.find((p) => !used.has(p.id)) ??
            (matches.length && !isGroup ? undefined : pool.find((p) => !used.has(p.id))) ??
            matches[0] ??
            pool[0];
          if (!pick) return null;
          used.add(pick.id);
          return pick.image;
        };

        const columns: NavColumn[] = shownIn(root.id).map((col) => {
          // Sub-categories first (their pools are smaller), so the group's own photo can be a different product.
          const children = shownIn(col.id).map((leaf) => ({
            name: leaf.name,
            slug: leaf.slug,
            href: collectionHref(leaf.slug),
            image: photo(leaf),
          }));
          return {
            name: col.name,
            slug: col.slug,
            href: collectionHref(col.slug),
            image: photo(col, children.length > 0),
            description: col.description,
            children,
          };
        });

        // Sizes: letter sizes in stock here; Kids shop by age band instead.
        const allSizes = products.flatMap((p) => p.sizes);
        const kids = root.slug === "kids";
        const present = new Set(allSizes.map(normalizeSize));
        const sizes: NavLink[] = kids
          ? AGE_BANDS.filter((b) => products.some((p) => sizesMatchAges(p.sizes, [b.key]))).map((b) => ({
              label: b.label,
              href: `${collectionHref(root.slug)}?ages=${b.key}`,
            }))
          : LETTER_SIZES.filter((s) => present.has(s)).map((s) => ({ label: s, href: `${collectionHref(root.slug)}?sizes=${s}` }));

        // Top labels: the brands with the most styles in stock here.
        const brandCount = new Map<string, { name: string; slug: string; n: number }>();
        for (const p of products) {
          if (!p.brand) continue;
          const b = brandCount.get(p.brand.slug) ?? { ...p.brand, n: 0 };
          b.n++;
          brandCount.set(p.brand.slug, b);
        }
        const labels = [...brandCount.values()]
          .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name))
          .slice(0, TOP_LABELS)
          .map((b) => ({ label: b.name, href: `${collectionHref(root.slug)}?brands=${b.slug}` }));

        return {
          name: root.name,
          slug: root.slug,
          href: collectionHref(root.slug),
          isVirtual: root.isVirtual,
          columns,
          image: root.image ?? (products.find((p) => p.image && !INTIMATE_TITLE.test(p.title) && !p.categoryIds.some((id) => intimate.has(id))) ?? products.find((p) => p.image))?.image ?? null,
          count: products.length,
          sizes: sizes.length >= 2 ? sizes : [],
          sizesTitle: kids ? "Shop by age" : "Shop your size",
          labels: labels.length >= 2 ? labels : [],
        };
      });

    // Synthetic "Brands" nav entry (links to the all-brands page; the menu lists every brand A to Z, and
    // the phone menu's "Our labels" row the brands with the most styles in stock).
    const stockByBrand = new Map<string, number>();
    for (const p of new Set([...productsIn.values()].flat())) {
      if (p.brand) stockByBrand.set(p.brand.slug, (stockByBrand.get(p.brand.slug) ?? 0) + 1);
    }
    items.push({
      labels: brandRows
        .filter((b) => stockByBrand.has(b.slug))
        .sort((a, b) => stockByBrand.get(b.slug)! - stockByBrand.get(a.slug)! || a.name.localeCompare(b.name))
        .slice(0, 12)
        .map((b) => ({ label: b.name, href: `/brands/${b.slug}` })),
      name: "Brands",
      slug: "brands",
      href: "/brands",
      isVirtual: false,
      columns: [],
      brands: brandRows.map((b) => ({ name: b.name, slug: b.slug, href: `/brands/${b.slug}` })),
    });
    return items;
  },
  ["nav-tree-v2"],
  { tags: ["nav"], revalidate: 3600 },
);
