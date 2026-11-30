import "server-only";
import { prisma } from "@/lib/prisma";
import { departmentOf } from "@/lib/seo/copy";

/**
 * Admin → Stock value: what the stock we hold is worth. One row per product with its pieces in stock
 * (active sizes/colours) and their value at the shop price, so the page can add them up by department,
 * category, brand, collection or price range, at any discount, in the browser.
 *
 * Each product counts once: in its department, in one category (its most specific category in that
 * department) and in one collection, so every grouping adds up to the same total.
 */
export type StockValueRow = {
  id: string;
  title: string;
  sku: string | null;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  brand: string;
  /** "Women", "Men", "Kids", "Beauty", "Jewellery" or "Other" */
  department: string;
  /** main category in the department, e.g. "Kids › Baby Girls 0-24M" */
  category: string;
  /** most specific category, e.g. "Kids › Baby Girls 0-24M › Dresses" (= category when there's none deeper) */
  subCategory: string;
  /** "Winter Collection", "Outlet", … or "Main range" */
  collection: string;
  /** shop price of one piece today (minor units) */
  priceMinor: number;
  /** price before any sale discount (the compare-at price when it's higher), one piece */
  fullPriceMinor: number;
  pieces: number;
  /** Σ pieces × today's shop price (a size can have its own price) */
  valueMinor: number;
  /** Σ pieces × price before sale discounts */
  fullValueMinor: number;
};

const DEPARTMENT_ROOTS = ["women", "men", "kids", "beauty", "jewellery"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export async function getStockValueRows(): Promise<StockValueRow[]> {
  const [cats, products] = await Promise.all([
    prisma.category.findMany({ select: { id: true, name: true, slug: true, parentId: true, level: true } }),
    prisma.product.findMany({
      select: {
        id: true,
        title: true,
        sku: true,
        status: true,
        gender: true,
        isOutlet: true,
        priceCents: true,
        compareAtCents: true,
        brand: { select: { name: true } },
        categories: { select: { categoryId: true } },
        variants: { where: { isActive: true, stock: { gt: 0 } }, select: { stock: true, priceCents: true } },
      },
    }),
  ]);

  const byId = new Map(cats.map((c) => [c.id, c]));
  /** the category's ancestors, root first, itself last */
  const chain = (id: string) => {
    const out: typeof cats = [];
    for (let c = byId.get(id); c && out.length < 8; c = c.parentId ? byId.get(c.parentId) : undefined) out.unshift(c);
    return out;
  };

  return products.map((p) => {
    const chains = p.categories.map((c) => chain(c.categoryId)).filter((ch) => ch.length > 0);
    const dept = departmentOf(p.gender, chains.map((ch) => ch[ch.length - 1].slug));
    const department = dept ? cap(dept) : "Other";

    // Category: the deepest one under the department's own root (not under Winter Collection etc.)
    const inDept = chains
      .filter((ch) => ch[0].slug === dept)
      .sort((a, b) => b.length - a.length || a[a.length - 1].name.localeCompare(b[b.length - 1].name))[0];
    const names = inDept ? inDept.slice(1).map((c) => c.name).filter((n) => n.toLowerCase() !== "other") : [];
    const category = names.length ? `${department} › ${names[0]}` : `${department} › Other`;
    const subCategory = names.length > 1 ? `${department} › ${names.join(" › ")}` : category;

    // Collection: roots that aren't departments (Winter Collection, …) and the Outlet flag
    const collections = [
      ...new Set(chains.map((ch) => ch[0]).filter((r) => !DEPARTMENT_ROOTS.includes(r.slug) && r.slug !== "outlet").map((r) => r.name)),
    ];
    if (p.isOutlet) collections.push("Outlet");

    const full = (unit: number) => Math.max(unit, p.compareAtCents ?? 0);
    let pieces = 0;
    let valueMinor = 0;
    let fullValueMinor = 0;
    for (const v of p.variants) {
      const unit = v.priceCents ?? p.priceCents;
      pieces += v.stock;
      valueMinor += v.stock * unit;
      fullValueMinor += v.stock * full(unit);
    }

    return {
      id: p.id,
      title: p.title,
      sku: p.sku,
      status: p.status,
      brand: p.brand?.name?.trim() || "No brand",
      department,
      category,
      subCategory,
      collection: collections.sort().join(" + ") || "Main range",
      priceMinor: p.priceCents,
      fullPriceMinor: full(p.priceCents),
      pieces,
      valueMinor,
      fullValueMinor,
    };
  });
}
