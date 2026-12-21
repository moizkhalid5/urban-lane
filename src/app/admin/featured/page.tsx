import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth/guards";
import { HOMEPAGE_SECTIONS, ensureFeaturedTables } from "@/lib/featured";
import { FeaturedAdmin } from "@/components/admin/FeaturedAdmin";

export const dynamic = "force-dynamic";

/** Admin → Homepage products: which products the homepage shows in its Featured rows, New arrivals and Outlet. */
export default async function AdminFeaturedPage() {
  await requireStaff();
  await ensureFeaturedTables();
  const [picks, products] = await Promise.all([
    prisma.featuredPick.findMany({
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      include: {
        product: {
          select: {
            title: true,
            sku: true,
            slug: true,
            status: true,
            images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
            variants: { where: { isActive: true }, select: { stock: true } },
          },
        },
      },
    }),
    prisma.product.findMany({
      where: { status: "ACTIVE" },
      orderBy: { title: "asc" },
      select: {
        id: true,
        title: true,
        sku: true,
        gender: true,
        isOutlet: true,
        images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
        variants: { where: { isActive: true, stock: { gt: 0 } }, select: { id: true }, take: 1 },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-medium">Homepage products</h1>
        <Link href="/" target="_blank" className="btn-secondary">
          View homepage
        </Link>
      </div>
      <div className="max-w-3xl space-y-2 text-sm text-ink-muted">
        <p>
          Choose which products the homepage shows in each section, in the order they should appear. A section with no
          products chosen fills itself automatically. <strong className="font-medium text-ink">Sold-out and hidden products are never
          shown on the homepage</strong>, whether you chose them or not, so a section never shows something a customer can&apos;t buy.
        </p>
        <p>
          The 3D ring at the top of the homepage has its own page:{" "}
          <Link href="/admin/ring" className="underline">
            Homepage ring
          </Link>
          .
        </p>
      </div>
      <nav aria-label="Sections" className="flex flex-wrap gap-2 text-sm">
        {HOMEPAGE_SECTIONS.map((sec) => (
          <a key={sec.slug} href={`#section-${sec.slug}`} className="rounded-full border border-line px-3 py-1 hover:border-ink">
            {sec.title}
          </a>
        ))}
      </nav>
      <FeaturedAdmin
        sections={HOMEPAGE_SECTIONS.map((sec) => ({ ...sec }))}
        picks={picks.map((p) => ({
          id: p.id,
          department: p.department,
          productId: p.productId,
          title: p.product.title,
          sku: p.product.sku,
          slug: p.product.slug,
          image: p.product.images[0]?.url ?? null,
          hidden: p.product.status !== "ACTIVE",
          soldOut: !p.product.variants.some((v) => v.stock > 0),
        }))}
        products={products.map((p) => ({
          id: p.id,
          title: p.title,
          sku: p.sku,
          gender: p.gender,
          isOutlet: p.isOutlet,
          inStock: p.variants.length > 0,
          image: p.images[0]?.url ?? null,
        }))}
      />
    </div>
  );
}
