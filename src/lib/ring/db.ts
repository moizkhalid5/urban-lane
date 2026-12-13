import { prisma } from "@/lib/prisma";

/**
 * Homepage "3D product ring" (components/home/ProductRing.tsx), set up in Admin → Homepage ring: which products
 * stand in the ring, in order, the photo each one uses, and the section's two headings. One row (id 1) in a
 * small table created on first use, because the host's deploy doesn't run migrations.
 */
const CREATE_RING = `CREATE TABLE IF NOT EXISTS \`HomeRing\` (
    \`id\` INTEGER NOT NULL,
    \`eyebrow\` VARCHAR(120) NOT NULL,
    \`heading\` VARCHAR(200) NOT NULL,
    \`items\` TEXT NOT NULL,
    \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (\`id\`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`;

/** One product in the ring. `image` null = the product's first photo. */
export type RingEntry = { productId: string; image: string | null };

export type RingSettings = { eyebrow: string; heading: string; items: RingEntry[] };

export const RING_MIN = 3;
export const RING_MAX = 30;
export const RING_DEFAULT_EYEBROW = "Shop the look";
export const RING_DEFAULT_HEADING = "Turn the ring, pick your style";

/**
 * The ring's first line-up, until the owner changes it: products whose photos show a model from the front,
 * head to toe, on plain white (picked by looking at every catalogue photo). Products that aren't on the site
 * are skipped.
 */
const DEFAULT_ITEMS: { slug: string; image: string }[] = [
  { slug: "burton-indigo-harrington-jacket-5059019570306", image: "/uploads/products/5059019570306/2.png" },
  { slug: "tu-clothing-active-grey-medium-impact-crossback-crop-top-138250352", image: "/uploads/products/138250352/2.png" },
  { slug: "check-suit-jacket-127-167", image: "/uploads/products/127-167/2.png" },
  { slug: "oasis-self-love-club-heart-cotton-pj-set-aaa02897-155-30", image: "/uploads/products/AAA02897-155-30/1.png" },
  { slug: "esprit-organic-cotton-pique-polo-shirt-camel-4063702748256", image: "/uploads/products/4063702748256/4.png" },
  { slug: "matalan-slimfit-jeggings-3777774", image: "/uploads/products/3777774/1.png" },
  { slug: "tu-clothing-yellow-and-blue-check-linen-rich-regular-fit-shirt-138285897", image: "/uploads/products/138285897/2.png" },
  { slug: "tu-clothing-stone-linen-rich-utility-trousers-138784848", image: "/uploads/products/138784848/1.png" },
  { slug: "racing-green-thinsulate-padded-jacket-black-xd001241-105-56", image: "/uploads/products/XD001241-105-56/1.png" },
  { slug: "dorothy-perkins-pink-with-white-star-shirt-with-pajama-set-33502604", image: "/uploads/products/33502604/2.png" },
  { slug: "burton-mb-collection-khaki-and-ecru-block-t-shirt-abb00204-135-30", image: "/uploads/products/ABB00204-135-30/2.png" },
  { slug: "hollister-applique-logo-graphic-tee-black-646114867", image: "/uploads/products/646114867/2.png" },
];

let ready: Promise<void> | null = null;
export function ensureRingTable(): Promise<void> {
  ready ??= prisma.$executeRawUnsafe(CREATE_RING).then(
    () => undefined,
    (err) => {
      ready = null;
      throw err;
    },
  );
  return ready;
}

/** A photo address the ring accepts: one of the shop's own uploads, or a full https address. */
export const isRingImage = (v: unknown): v is string => typeof v === "string" && v.length <= 500 && (/^\/uploads\/[^\s"'<>]+$/.test(v) || /^https:\/\/[^\s"'<>]+$/.test(v));

function parseItems(raw: string): RingEntry[] {
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list
      .filter((e) => e && typeof e.productId === "string")
      .map((e) => ({ productId: e.productId as string, image: isRingImage(e.image) ? e.image : null }))
      .slice(0, RING_MAX);
  } catch {
    return [];
  }
}

/** The saved ring. The first time, it's filled with the default line-up. */
export async function getRingSettings(): Promise<RingSettings> {
  await ensureRingTable();
  const rows = await prisma.$queryRaw<{ eyebrow: string; heading: string; items: string }[]>`SELECT eyebrow, heading, items FROM HomeRing WHERE id = 1`;
  if (rows[0]) return { eyebrow: rows[0].eyebrow, heading: rows[0].heading, items: parseItems(rows[0].items) };

  const found = await prisma.product.findMany({ where: { slug: { in: DEFAULT_ITEMS.map((d) => d.slug) } }, select: { id: true, slug: true } });
  const items = DEFAULT_ITEMS.flatMap((d) => {
    const p = found.find((f) => f.slug === d.slug);
    return p ? [{ productId: p.id, image: d.image }] : [];
  });
  await prisma.$executeRaw`INSERT IGNORE INTO HomeRing (id, eyebrow, heading, items) VALUES (1, ${RING_DEFAULT_EYEBROW}, ${RING_DEFAULT_HEADING}, ${JSON.stringify(items)})`;
  return { eyebrow: RING_DEFAULT_EYEBROW, heading: RING_DEFAULT_HEADING, items };
}

export async function saveRingSettings(s: RingSettings): Promise<void> {
  await ensureRingTable();
  const items = JSON.stringify(s.items.slice(0, RING_MAX));
  await prisma.$executeRaw`INSERT INTO HomeRing (id, eyebrow, heading, items, updatedAt) VALUES (1, ${s.eyebrow}, ${s.heading}, ${items}, NOW(3))
    ON DUPLICATE KEY UPDATE eyebrow = VALUES(eyebrow), heading = VALUES(heading), items = VALUES(items), updatedAt = NOW(3)`;
}
