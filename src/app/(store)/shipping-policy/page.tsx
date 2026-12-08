import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { pageMetadata, rupees } from "@/lib/seo/meta";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = pageMetadata({
  path: "/shipping-policy",
  title: "Delivery Across Pakistan: Times and Charges",
  description:
    "Urban Lane delivers original UK brands across Pakistan in 3–5 working days, with cash on delivery. See delivery charges, free delivery over the minimum and order tracking.",
});

export default async function ShippingPolicyPage() {
  const s = await getSiteSettings();
  const free = s.freeShippingThresholdCents;
  return (
    <PageShell title="Delivery & Shipping">
      <h2>Delivery times</h2>
      <p>Standard delivery takes 3–5 working days. Express delivery, where available, takes 1–2 working days. Orders are processed Monday to Saturday, excluding public holidays.</p>
      <h2>Shipping costs</h2>
      <p>
        Standard delivery anywhere in Pakistan is {rupees(s.flatShippingCents)}
        {free != null ? <>, and free on orders over {rupees(free)}</> : null}. The exact charge is shown in your bag and at checkout
        before you pay, and you can pay cash on delivery.
      </p>
      <h2>Order tracking</h2>
      <p>Once your order ships, we&apos;ll email you a tracking number. You can also view order status any time from your account&apos;s Orders page.</p>
      <h2>International shipping</h2>
      <p>Availability and timelines for international destinations vary. Any customs duties or taxes are the responsibility of the recipient.</p>
    </PageShell>
  );
}
