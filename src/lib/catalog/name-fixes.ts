import "server-only";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

/**
 * Product-name corrections that ship with the code (the host runs no data step after a deploy), applied
 * once at server start: brand names spelt wrongly ("RiverIsland", "Dorothy perkins"), words in capitals
 * ("OYSHO BLACK…"), double spaces and typos, and the Debenhams "5pp … Fb" knicker packs named in full.
 *
 * A product is changed only while its name is still exactly the old one, so a name edited in the admin
 * since is left alone. Only the name changes: the product's address (slug) stays, so no link breaks.
 */
const BATCHES = [{ version: "product-names-2026-12", load: () => import("./product-names-2026-12.json") }];

type Batch = { version: string; renames: { slug: string; from: string; to: string }[] };

export async function applyNameFixesOnce(): Promise<void> {
  for (const b of BATCHES) {
    try {
      const done = await prisma.auditLog.findFirst({ where: { action: "product_names.fix", entityId: b.version }, select: { id: true } });
      if (done) continue;
      const file = await b.load();
      const data = (file.default ?? file) as Batch;
      let renamed = 0;
      for (const r of data.renames) {
        const res = await prisma.product.updateMany({ where: { slug: r.slug, title: r.from }, data: { title: r.to } });
        renamed += res.count;
      }
      const report = { listed: data.renames.length, renamed, skipped: data.renames.length - renamed };
      await logAudit(undefined, "product_names.fix", "Product", b.version, report);
      console.log(`[product names] ${b.version}:`, JSON.stringify(report));
    } catch (err) {
      console.error(`[product names] Couldn't apply ${b.version}.`, err);
    }
  }
}
