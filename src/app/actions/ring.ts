"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth/guards";
import { logAudit } from "@/lib/audit";
import { RING_MAX, isRingImage, saveRingSettings, type RingEntry } from "@/lib/ring/db";

export type RingResult = { ok: boolean; message?: string };

/** Admin → Homepage ring: saves the headings and the products (in order) with the photo each one uses. */
export async function saveRing(input: { eyebrow: string; heading: string; items: { productId: string; image: string | null }[] }): Promise<RingResult> {
  const user = await requireStaff();
  const eyebrow = String(input.eyebrow ?? "").trim().slice(0, 120);
  const heading = String(input.heading ?? "").trim().slice(0, 200);
  if (!heading) return { ok: false, message: "Please write the big heading." };
  const list = Array.isArray(input.items) ? input.items : [];
  if (list.length > RING_MAX) return { ok: false, message: `The ring holds up to ${RING_MAX} products. Remove some first.` };
  const ids = list.map((e) => String(e?.productId ?? ""));
  if (new Set(ids).size !== ids.length) return { ok: false, message: "A product is in the ring twice." };
  const found = await prisma.product.findMany({ where: { id: { in: ids } }, select: { id: true } });
  if (found.length !== ids.length) return { ok: false, message: "One of the products no longer exists. Reload the page and try again." };
  const items: RingEntry[] = list.map((e) => ({ productId: String(e.productId), image: isRingImage(e.image) ? e.image : null }));

  await saveRingSettings({ eyebrow, heading, items });
  await logAudit(user.id, "ring.save", "HomeRing", "1", { eyebrow, heading, count: items.length });
  revalidatePath("/");
  revalidatePath("/admin/ring");
  return { ok: true };
}
