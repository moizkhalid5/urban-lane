import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth/guards";
import { getRingSettings, RING_MAX, RING_MIN } from "@/lib/ring/db";
import { RingAdmin } from "@/components/admin/RingAdmin";

export const dynamic = "force-dynamic";

/** Admin → Homepage ring: the products standing in the homepage's 3D ring, their photos and the headings. */
export default async function AdminRingPage() {
  await requireStaff();
  const [settings, products] = await Promise.all([
    getRingSettings(),
    prisma.product.findMany({
      where: { status: "ACTIVE", images: { some: {} } },
      orderBy: { title: "asc" },
      select: { id: true, title: true, sku: true, gender: true, images: { orderBy: { position: "asc" }, select: { url: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-medium">Homepage ring</h1>
        <Link href="/#ring-heading" target="_blank" className="btn-secondary">
          View homepage
        </Link>
      </div>
      <p className="max-w-3xl text-sm text-ink-muted">
        The homepage ring shows products standing round a turntable. Choose {RING_MIN} to {RING_MAX} products, in the
        order they stand, and the photo each one uses. The best photos show the model from the front, head to toe, on
        plain white: the white is cut away on the page, so the figures stand on the floor. With fewer than {RING_MIN}{" "}
        products chosen, the ring shows the 10 newest products instead. Hidden products are skipped.
      </p>
      <RingAdmin
        min={RING_MIN}
        max={RING_MAX}
        initial={settings}
        products={products.map((p) => ({ id: p.id, title: p.title, sku: p.sku, gender: p.gender, images: p.images.map((i) => i.url) }))}
      />
    </div>
  );
}
