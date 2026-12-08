import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { Accordion } from "@/components/ui/Accordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteSettings } from "@/lib/settings";
import { pageMetadata, rupees } from "@/lib/seo/meta";

export const metadata: Metadata = pageMetadata({
  path: "/faq",
  title: "FAQ: Delivery, Payment, Sizes & Returns in Pakistan",
  description:
    "Answers about Urban Lane: are the products original, delivery times and charges across Pakistan, cash on delivery, Easypaisa and JazzCash, sizes and free returns.",
});

/** The questions, with the shop's real delivery charges (Admin → Settings). */
async function faqs() {
  const s = await getSiteSettings();
  const free = s.freeShippingThresholdCents;
  return [
    {
      title: "Are your products original?",
      content:
        "Yes. We sell original, brand-new stock from UK high-street brands such as Next, H&M, Marks & Spencer and River Island, and original makeup from brands such as Maybelline, Rimmel and L'Oréal. Where we know a product's UK price, its page shows it next to ours.",
    },
    {
      title: "Do you deliver all over Pakistan?",
      content: "Yes, we deliver to cities and towns across Pakistan. Standard delivery takes 3–5 working days. Express delivery (where available) takes 1–2 working days.",
    },
    {
      title: "How much is delivery?",
      content: `Standard delivery is ${rupees(s.flatShippingCents)}${free != null ? `, and free on orders over ${rupees(free)}` : ""}. The exact charge is shown in your bag before you pay.`,
    },
    {
      title: "What payment methods do you accept?",
      content:
        "We accept Cash on Delivery, Easypaisa and JazzCash. For Easypaisa or JazzCash, send the order total to the number shown at checkout, then send us a screenshot of the payment with your order number on WhatsApp. We confirm your order as soon as the payment arrives.",
    },
    { title: "How do I track my order?", content: "Sign in and visit your account's Orders page. Once your order ships, you'll receive an email with tracking details." },
    {
      title: "What is your return policy?",
      content: "Returns are free within 14 days of delivery on most items. Items must be unworn, with their tags. Submit a request on our returns page and our team will guide you through it.",
    },
    {
      title: "How do I choose the right size?",
      content:
        "Our clothes use UK sizes. Each product page includes the brand's size guide. If you're between sizes, we generally recommend sizing up, or contact us on WhatsApp for help.",
    },
  ];
}

export default async function FaqPage() {
  const items = await faqs();
  return (
    <PageShell title="Frequently Asked Questions">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((q) => ({ "@type": "Question", name: q.title, acceptedAnswer: { "@type": "Answer", text: q.content } })),
        }}
      />
      <Accordion items={items} defaultOpen={-1} />
    </PageShell>
  );
}
