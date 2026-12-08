import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/meta";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: "About Urban Lane: Original UK Brands in Pakistan",
  description:
    "Urban Lane sells original UK high-street clothing and makeup (Next, H&M, M&S, River Island, Maybelline and more) in Pakistan, with cash on delivery and free returns.",
});

export default function AboutPage() {
  return (
    <PageShell title="About Urban Lane" intro="Original UK high-street brands, for shoppers in Pakistan.">
      <p>
        Urban Lane is an online shop for original, brand-new clothing and makeup from UK high-street brands: Next, H&amp;M,
        Marks &amp; Spencer, River Island, Tu, New Look, Burton and Debenhams, and makeup from Maybelline, Rimmel, L&apos;Oréal,
        NYX and Max Factor. We sell women&apos;s, men&apos;s and kids&apos; clothing, lingerie, nightwear and beauty.
      </p>
      <h2>Why shop with us</h2>
      <ul>
        <li>
          <strong>Original stock.</strong> Every piece is the brand&apos;s own product, new with its labels. Where we know a
          product&apos;s UK price, its page shows it next to ours.
        </li>
        <li>
          <strong>Already in Pakistan.</strong> The stock is here, so there are no customs charges or long waits: orders are
          delivered across Pakistan in 3–5 working days.
        </li>
        <li>
          <strong>Pay how you like.</strong> Cash on delivery, Easypaisa or JazzCash.
        </li>
        <li>
          <strong>Free returns.</strong> Changed your mind? You have 14 days from delivery to return an item for free.
        </li>
        <li>
          <strong>Real sizes.</strong> Product pages carry the brand&apos;s own size chart, so UK sizes are easy to get right.
        </li>
      </ul>
      <h2>Shops and resellers</h2>
      <p>
        We also sell our stock in bulk to shops across Pakistan. See our <a href="/wholesale">wholesale page</a>.
      </p>
      <h2>Get in touch</h2>
      <p>
        Questions? Visit our <a href="/contact">contact page</a> or browse our <a href="/faq">FAQ</a>.
      </p>
    </PageShell>
  );
}
