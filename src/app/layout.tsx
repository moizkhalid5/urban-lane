import type { Metadata } from "next";
import { inter } from "@/fonts";
import "./globals.css";


import { APP_URL } from "@/lib/site";
import { SHARE_IMAGE } from "@/lib/seo/meta";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Urban Lane: Original UK Brands Online in Pakistan",
    template: "%s | Urban Lane",
  },
  description:
    "Original UK high-street brands in Pakistan: clothing for women, men and kids, and original makeup. Cash on delivery, Easypaisa and JazzCash.",
  // No `url` here: a page without its own would otherwise be shared as the homepage. Pages set their own
  // address and picture (lib/seo/meta.ts); this picture is the fallback.
  openGraph: {
    type: "website",
    siteName: "Urban Lane",
    locale: "en_PK",
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  // Google Search Console ownership (HTML-tag method). Public by design; keep it, or Search Console loses access.
  verification: { google: "OY6N6rVdZdPkiSvkNuG655RMVcESuBA7YhN_cwzbo5E" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // English, for shoppers in Pakistan (the .uk domain alone would say United Kingdom)
    <html lang="en-PK" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
