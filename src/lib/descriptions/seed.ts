import "server-only";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { approveDraft, ensureDraftsTable, importDrafts } from "./drafts";

/**
 * Description batches that ship with the code (the host runs no data step after a deploy). Each loads once,
 * at server start, into Admin → Products → Descriptions:
 * - a product whose description is still thin (nothing, "N/a", a line copied from a brand site: 30 words or
 *   fewer) gets the new description and Details straight away. It shows as approved there, with Undo;
 * - a product that has a fuller description by then (written in the admin since) is left as it is, and
 *   its draft waits in the review queue.
 */
const SEEDS = [{ version: "descriptions-2026-12", load: () => import("./seed/descriptions-2026-12.json") }];

const THIN_WORDS = 30;
const words = (s: string | null) => (s ?? "").trim().split(/\s+/).filter(Boolean).length;

export async function seedDescriptionsOnce(): Promise<void> {
  for (const s of SEEDS) {
    try {
      const done = await prisma.auditLog.findFirst({ where: { action: "descriptions.seed", entityId: s.version }, select: { id: true } });
      if (done) continue;
      await ensureDraftsTable();
      const file = await s.load();
      const data = (file.default ?? file) as { batch: string };
      const loaded = await importDrafts(data);

      const pending = await prisma.$queryRaw<{ productId: string; proposed: string }[]>`
        SELECT productId, proposed FROM ProductCopyDraft WHERE batch = ${data.batch} AND status = 'pending'`;
      const products = await prisma.product.findMany({
        where: { id: { in: pending.map((p) => p.productId) } },
        select: { id: true, description: true },
      });
      let applied = 0;
      for (const d of pending) {
        const p = products.find((x) => x.id === d.productId);
        if (!p || words(p.description) > THIN_WORDS) continue;
        await approveDraft(d.productId, d.proposed);
        applied += 1;
      }
      const report = { ...loaded, unknown: loaded.unknown.length, applied, waitingForReview: pending.length - applied };
      await logAudit(undefined, "descriptions.seed", "Product", s.version, report);
      console.log(`[descriptions] ${s.version}:`, JSON.stringify(report));
    } catch (err) {
      console.error(`[descriptions] Couldn't load ${s.version}.`, err);
    }
  }
}
