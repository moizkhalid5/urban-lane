/** Runs once when the server starts (Next.js instrumentation hook). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  // One-time catalogue updates that Hostinger can't run as a separate step after a deploy
  const { applyVariantSkusOnce } = await import("@/lib/catalog/variant-skus");
  await applyVariantSkusOnce();
  // Easypaisa / JazzCash and the one-time payment settings fix (lib/payments/settings.ts)
  const { ensurePaymentTables } = await import("@/lib/payments/settings");
  await ensurePaymentTables().catch((err) => console.error("[payments] Couldn't set up the payment settings.", err));
  // New wholesale prospects (research files) into Admin → Wholesale, once each (lib/wholesale/seed.ts)
  const { seedWholesaleProspectsOnce } = await import("@/lib/wholesale/seed");
  await seedWholesaleProspectsOnce();
  // New product descriptions, applied to products whose description is still thin (lib/descriptions/seed.ts)
  const { seedDescriptionsOnce } = await import("@/lib/descriptions/seed");
  await seedDescriptionsOnce();
  // Product-name corrections (spelling, capitals, typos), once each (lib/catalog/name-fixes.ts)
  const { applyNameFixesOnce } = await import("@/lib/catalog/name-fixes");
  await applyNameFixesOnce();
  // Tell Bing (and the other IndexNow engines) about new and changed pages; live site only (lib/seo/indexnow.ts)
  const { scheduleIndexNow } = await import("@/lib/seo/indexnow");
  scheduleIndexNow();
}
