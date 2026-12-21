import { prisma } from "@/lib/prisma";

/**
 * The homepage's product sections and the products the admin picked for them (Admin → Homepage products):
 * the "Featured" rows for Men's, Women's and Kids' (components/home/FeaturedSplit.tsx), "New arrivals" and
 * "Outlet". A section with none picked fills itself automatically. Sold-out and hidden products never show
 * on the homepage, picked or not. The table is created on first use, because the host's deploy doesn't run
 * migrations. Same SQL as prisma/migrations/20261028120000_featured_picks. Its `department` column holds
 * the section's slug.
 */
const CREATE_PICK = `CREATE TABLE IF NOT EXISTS \`FeaturedPick\` (
    \`id\` VARCHAR(191) NOT NULL,
    \`department\` VARCHAR(20) NOT NULL,
    \`productId\` VARCHAR(191) NOT NULL,
    \`position\` INTEGER NOT NULL DEFAULT 0,
    \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    UNIQUE INDEX \`FeaturedPick_department_productId_key\`(\`department\`, \`productId\`),
    INDEX \`FeaturedPick_department_position_idx\`(\`department\`, \`position\`),
    PRIMARY KEY (\`id\`),
    CONSTRAINT \`FeaturedPick_productId_fkey\` FOREIGN KEY (\`productId\`) REFERENCES \`Product\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`;

/** The "Featured" rows, in order (slug = the department's collection). */
export const FEATURED_DEPARTMENTS = [
  { slug: "men", title: "Men's" },
  { slug: "women", title: "Women's" },
  { slug: "kids", title: "Kids'" },
] as const;

/** Every homepage section whose products the admin can pick, in the order they appear on the homepage. */
export const HOMEPAGE_SECTIONS = [
  ...FEATURED_DEPARTMENTS.map((d) => ({
    slug: d.slug,
    title: `${d.title} row`,
    where: `Featured, beside the ${d.title.toLowerCase()} photo`,
    auto: `${d.title} featured products`,
    max: 12,
    department: d.slug as string | null,
  })),
  {
    slug: "new-arrivals",
    title: "New arrivals",
    where: "the grid under the Winter banner, 4 products per line",
    auto: "the newest products",
    max: 12,
    department: null,
  },
  {
    slug: "outlet",
    title: "Outlet",
    where: "the grid under New arrivals, 4 products per line",
    auto: "Outlet products",
    max: 8,
    department: null,
  },
] as const;

export type HomepageSectionSlug = (typeof HOMEPAGE_SECTIONS)[number]["slug"];

export const homepageSection = (slug: string) => HOMEPAGE_SECTIONS.find((s) => s.slug === slug);

let ready: Promise<void> | null = null;
export function ensureFeaturedTables(): Promise<void> {
  ready ??= prisma.$executeRawUnsafe(CREATE_PICK).then(
    () => undefined,
    (err) => {
      ready = null;
      throw err;
    },
  );
  return ready;
}

/** Picked product ids per department, in order. Empty (never throws) if the table can't be read. */
export async function getFeaturedPickIds(): Promise<Record<string, string[]>> {
  try {
    await ensureFeaturedTables();
    const picks = await prisma.featuredPick.findMany({ orderBy: [{ position: "asc" }, { createdAt: "asc" }], select: { department: true, productId: true } });
    const out: Record<string, string[]> = {};
    for (const p of picks) (out[p.department] ??= []).push(p.productId);
    return out;
  } catch (err) {
    console.error("[featured] Couldn't read the picked products.", err);
    return {};
  }
}
