/**
 * Buying guides (/guides): longer answers to the questions shoppers in Pakistan type into Google and ask
 * AI assistants (ChatGPT, Copilot, Perplexity, Gemini) before buying UK brands. Each answers its question
 * near the top in plain words, then goes into detail, and ends with short questions and answers, because
 * that's the shape both search engines and AI assistants quote from.
 *
 * Facts only: general know-how that is true for any shopper, plus the shop's own policies exactly as on the
 * Shipping, Returns and About pages. No claims about other sellers, no invented numbers.
 *
 * Text conventions: [words](/path) becomes a link; {flat} and {freeOver} are filled from Admin → Settings
 * (the delivery charge and the free-delivery threshold), so they always match checkout.
 *
 * The pages are laid out like a magazine's journal: a cover photo, photos after some sections, and the
 * shop's own products at the end. Photos and their credits live in ./photos.ts.
 */

import type { ProductFilter } from "@/lib/queries/products";
import { PHOTOS, type GuidePhoto } from "./photos";

export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  /** Bullet points. When every point starts with a short label and a colon ("Waist: …"), the label is bold. */
  list?: string[];
  /** A small table after the paragraphs, e.g. size conversions. */
  table?: { head: string[]; rows: string[][] };
  /** A photo at the end of the section. */
  photo?: GuidePhoto;
};

export type GuideArticle = {
  slug: string;
  /** One or two words shown above the title and on the article's card, e.g. "Sizing". */
  topic: string;
  /** Page heading. */
  title: string;
  /** Search title (≤ 65 characters) and description (≤ 160). */
  metaTitle: string;
  description: string;
  /** Shown on the guides list and as the first paragraph: the short answer. */
  summary: string;
  /** When the text was last checked (YYYY-MM-DD). */
  updated: string;
  sections: GuideSection[];
  faqs: { q: string; a: string }[];
  /** The main photo: top of the article, its card on /guides, and (as a 1200×630 copy) its link preview. */
  cover: GuidePhoto;
  /** Shop pages to carry on to. */
  shop: { name: string; href: string }[];
  /** "Shop the guide": in-stock products shown under the article, and the page that has them all. */
  products: { heading: string; href: string; filter: Pick<ProductFilter, "categorySlug" | "brandSlugs" | "sort"> };
  /** Listing pages (category or brand slugs) that link back to this guide. */
  relatedTo: { categories?: string[]; brands?: string[] };
};

export const GUIDES: GuideArticle[] = [
  {
    slug: "how-to-tell-original-uk-brand-clothes",
    topic: "Authenticity",
    title: "How to tell if UK-brand clothes are original",
    metaTitle: "How to Tell if Next, M&S or H&M Clothes Are Original",
    description:
      "A simple checklist for spotting original Next, M&S, H&M and other UK-brand clothes in Pakistan: labels, product codes, stitching, price and the seller.",
    summary:
      "Original UK-brand clothes have a woven brand label, a care label with the fabric and a product code, and finishing that matches the price. Check the code on the brand's own website, be wary of prices far below everyone else's, and buy from a seller who names the brand and lets you return the item.",
    updated: "2026-12-14",
    sections: [
      {
        heading: "1. Look at the labels",
        paragraphs: [
          "Every original piece from a UK high-street brand carries at least two labels. The brand label at the neck or waistband is usually woven or neatly printed, with sharp, even lettering. The care label, sewn into a side seam, lists the fabric (for example \"100% cotton\"), washing instructions and usually a product or style code.",
          "Big brands such as Next, H&M and Marks & Spencer sell in many countries, so their care labels often repeat the same text in several languages. A copy tends to have a thin, blurry or misspelt label, or none at all.",
        ],
        photo: PHOTOS.originalLabels,
      },
      {
        heading: "2. Check the product code",
        paragraphs: [
          "Most brands print a code on the care label or the price tag. Next, for example, uses six-digit item numbers written like 123-456. Type the code, or the product's name, into the brand's own UK website or into Google: if the photos that come up show the same item in the same colour, that's a strong sign it's genuine. Urban Lane lists the brand's own product code on many product pages for exactly this reason.",
        ],
      },
      {
        heading: "3. Feel the fabric and check the stitching",
        list: [
          "Seams should be straight and even, with no loose threads hanging from the hems.",
          "Patterns such as checks and stripes usually line up at the seams on better-made clothes.",
          "Zips, buttons and poppers should feel solid; branded zips and buttons are common on jackets and jeans.",
          "The fabric should match the label: a shirt labelled cotton shouldn't feel shiny and plasticky.",
        ],
        photo: PHOTOS.originalStitching,
      },
      {
        heading: "4. Compare the price",
        paragraphs: [
          "Original UK-brand clothes cost money to make and to bring to Pakistan. A price far below what other sellers ask for the same item is the most common warning sign. Where we know an item's UK price, our product pages show it next to ours, so you can see the difference for yourself.",
        ],
      },
      {
        heading: "5. Check the seller",
        paragraphs: [
          "A trustworthy seller names the brand on every product, shows real photos, gives a phone number you can call, and lets you return something that isn't right. At Urban Lane you can pay [cash on delivery](/faq), returns are free within 14 days of delivery ([how returns work](/returns)), and you can reach us on WhatsApp or by phone from the [contact page](/contact).",
        ],
        photo: PHOTOS.originalSeller,
      },
    ],
    faqs: [
      {
        q: "Are UK brands like Next and M&S made in the UK?",
        a: "Usually not. Like most high-street brands, they make their clothes in factories in many countries, often Bangladesh, India, China, Sri Lanka, Turkey and Pakistan. \"Made in Bangladesh\" on a Next label is normal and doesn't mean the item is a copy.",
      },
      {
        q: "Does a missing price tag mean the item is fake?",
        a: "No. Paper price tags are often removed when stock is moved or sold on. The sewn-in brand and care labels matter more.",
      },
      {
        q: "Are Urban Lane's products original?",
        a: "Yes. Everything we sell is the brand's own product, brand new with its labels. If anything isn't right, you can return it free within 14 days of delivery.",
      },
    ],
    cover: PHOTOS.originalCover,
    shop: [
      { name: "Shop Next", href: "/brands/next" },
      { name: "Shop M&S", href: "/brands/m-and-s" },
      { name: "Shop H&M", href: "/brands/h-and-m" },
    ],
    products: { heading: "Original Next, M&S and H&M", href: "/brands", filter: { brandSlugs: ["next", "m-and-s", "h-and-m"], sort: "featured" } },
    relatedTo: { categories: ["women", "men", "kids"], brands: ["next", "m-and-s", "h-and-m", "river-island", "tu-clothing", "new-look", "burton", "debenhams"] },
  },
  {
    slug: "uk-size-guide-pakistan",
    topic: "Sizing",
    title: "UK clothing size guide for Pakistan",
    metaTitle: "UK Size Guide for Pakistan: Women, Men, Kids & Bras",
    description:
      "UK clothing sizes explained for shoppers in Pakistan: women's UK to EU and US sizes, men's chest and waist sizes, kids' ages, bra sizes and how to measure.",
    summary:
      "Women's UK sizes go up in twos (UK 8, 10, 12…) and are two numbers below US sizes and 28 above EU sizes, so UK 10 = US 6 = EU 38. Men's tops are sized by chest (S, M, L, XL), trousers by waist and leg in inches (32R), and kids' clothes by age. Measure yourself and compare with the brand's size chart on the product page.",
    updated: "2026-12-14",
    sections: [
      {
        heading: "Women's sizes: UK, EU and US",
        paragraphs: ["UK dress sizes are the same for tops, dresses and trousers. The usual conversion is:"],
        table: {
          head: ["UK", "EU", "US", "Letter size"],
          rows: [
            ["6", "34", "2", "Often XS"],
            ["8", "36", "4", "XS–S"],
            ["10", "38", "6", "S"],
            ["12", "40", "8", "M"],
            ["14", "42", "10", "M–L"],
            ["16", "44", "12", "L"],
            ["18", "46", "14", "XL"],
          ],
        },
      },
      {
        heading: "How letter sizes (S, M, L) compare with local sizes",
        paragraphs: [
          "Letter sizes aren't fixed: one brand's Medium can be another's Small. That's especially true when comparing UK brands with local Pakistani brands, whose sizing differs. Always go by measurements rather than the letter. Each of our product pages shows the brand's own size chart.",
          "H&M labels women's clothes in EU sizes (34, 36, 38…) as well as letters, so use the EU column above for H&M.",
        ],
        photo: PHOTOS.sizeLetters,
      },
      {
        heading: "Men's sizes",
        paragraphs: [
          "T-shirts, shirts, jumpers and jackets are sized by chest: S, M, L, XL, or the chest in inches. Formal shirts are often sized by collar instead (15, 15.5, 16 inches…). Suit jackets use the chest in inches with a length: 40R is a 40-inch chest with a regular length.",
          "Trousers, chinos and jeans use the waist in inches plus the leg: 32R is a 32-inch waist with a regular leg; S means short and L long. If you're between two waist sizes, the bigger one is usually the safer choice.",
        ],
      },
      {
        heading: "Kids' and baby sizes",
        paragraphs: [
          "UK brands size children's clothes by age: newborn, 0–3 months, 3–6 months and so on for babies, then years (2–3 years, 3–4 years…). Some brands, such as H&M, also give the child's height in centimetres, which is more accurate than age. Children grow fast, so if your child is near the top of an age range, take the next size up.",
        ],
        photo: PHOTOS.sizeKids,
      },
      {
        heading: "Bra sizes",
        paragraphs: [
          "UK bra sizes combine the band (the measurement under the bust, in inches: 32, 34, 36…) with a cup letter. Some European brands give the band in centimetres instead: EU 70 = UK 32, 75 = 34, 80 = 36, 85 = 38. UK cups after D go DD, E, F, FF, G, which is different from US sizing, so go by the UK letters on UK brands.",
        ],
      },
      {
        heading: "How to measure yourself",
        list: [
          "Bust or chest: around the fullest part, keeping the tape level under the arms.",
          "Waist: around your natural waist, the narrowest part (for trousers, where you wear them).",
          "Hips: around the widest part of your hips.",
          "Inside leg: from the top of the inner thigh down to the ankle.",
          "Easier still: lay a well-fitting item of your own flat, measure it, and compare it with the size chart.",
        ],
        photo: PHOTOS.sizeMeasure,
      },
    ],
    faqs: [
      {
        q: "Is UK size 10 small or medium?",
        a: "UK 10 is usually a Small (it equals EU 38 and US 6). UK 12 is usually a Medium. It varies a little by brand, so check the size chart on the product page.",
      },
      {
        q: "What if the size doesn't fit?",
        a: "Returns are free within 14 days of delivery at Urban Lane, as long as the item is unworn with its tags on. See the Returns page for how to send it back.",
      },
      {
        q: "Do UK brands run smaller than Pakistani brands?",
        a: "Sizing differs between brands and countries, so it's best not to assume. Compare your measurements, or a garment that fits you well, with the size chart on the product page.",
      },
    ],
    cover: PHOTOS.sizeCover,
    shop: [
      { name: "Women", href: "/collections/women" },
      { name: "Men", href: "/collections/men" },
      { name: "Kids", href: "/collections/kids" },
    ],
    products: { heading: "Women's favourites", href: "/collections/women", filter: { categorySlug: "women", sort: "featured" } },
    relatedTo: {
      categories: ["women", "men", "kids", "women-dresses", "women-tops", "women-trousers", "women-trousers-jeans", "women-lingerie", "women-lingerie-bras", "men-tops", "men-tops-shirts", "men-trousers", "men-trousers-chinos", "men-trousers-jeans", "men-suits", "kids-baby-girls-0-24m", "kids-baby-boys-0-24m", "kids-girls-2-8-yrs", "kids-boys-2-8-yrs"],
      brands: ["next", "h-and-m", "m-and-s", "tu-clothing", "new-look", "river-island", "oysho"],
    },
  },
  {
    slug: "buy-uk-brands-in-pakistan",
    topic: "How to buy",
    title: "How to buy UK brands in Pakistan",
    metaTitle: "How to Buy UK Brands in Pakistan: Your Options Compared",
    description:
      "Ordering from UK websites, parcel forwarders or a shop in Pakistan: what each costs and what to check, for Next, M&S, H&M and other UK brands.",
    summary:
      "There are three ways: order from the brand's website and pay international delivery (plus any customs charges), use a parcel-forwarding service, or buy from a shop that already has the stock in Pakistan. Buying locally means rupee prices, cash on delivery and easy returns; ordering from abroad gives the widest choice but costs more and takes longer.",
    updated: "2026-12-14",
    sections: [
      {
        heading: "Option 1: order from the brand's own website",
        paragraphs: [
          "Some UK brands deliver to Pakistan from their own websites; many don't. Where they do, you pay in pounds or dollars by card, international delivery is added at checkout, and customs duty and taxes may be charged when the parcel arrives. Returns usually mean posting the item back abroad at your own cost.",
          "This gives you the brand's full range, so it suits a specific item you can't find anywhere else.",
        ],
        photo: PHOTOS.buyOnline,
      },
      {
        heading: "Option 2: a parcel-forwarding service",
        paragraphs: [
          "Forwarders give you a UK address: you shop on UK websites, they receive the parcels and send them on to Pakistan, charging by weight. It opens up shops that don't deliver abroad, but you pay the item, UK delivery to the forwarder, the forwarding fee and any customs charges, and returning something is difficult.",
        ],
        photo: PHOTOS.buyForwarder,
      },
      {
        heading: "Option 3: buy from a shop in Pakistan",
        paragraphs: [
          "Shops that bring UK-brand stock to Pakistan sell in rupees and deliver locally. The choice is narrower than the brand's own website (often one or two sizes of each piece), so check the seller as well as the item: see [how to tell if UK-brand clothes are original](/guides/how-to-tell-original-uk-brand-clothes).",
          "Urban Lane works this way. The stock is already in Pakistan, so there are no customs charges to pay. Delivery takes 3–5 working days anywhere in Pakistan and costs {flat}, free on orders over {freeOver}. You can pay cash on delivery, Easypaisa or JazzCash, and returns are free within 14 days of delivery.",
        ],
        photo: PHOTOS.buyLocal,
      },
      {
        heading: "Which is right for you?",
        list: [
          "You want one specific item in a particular size: try the brand's website or a forwarder, and budget for delivery and customs.",
          "You want to pay in rupees, cash on delivery, with easy returns: buy from a shop in Pakistan.",
          "You're buying for children or babies, who need new sizes often: local shops are usually the simpler choice.",
        ],
      },
    ],
    faqs: [
      {
        q: "Do I pay customs on clothes ordered from the UK?",
        a: "Parcels sent from abroad can be charged customs duty and taxes when they arrive in Pakistan, depending on their value and contents. Buying from stock that's already in Pakistan avoids this.",
      },
      {
        q: "How long does delivery take from Urban Lane?",
        a: "Standard delivery takes 3–5 working days anywhere in Pakistan. Orders are processed Monday to Saturday, except public holidays.",
      },
      {
        q: "Can I pay cash on delivery?",
        a: "Yes. Urban Lane takes cash on delivery across Pakistan, and Easypaisa and JazzCash.",
      },
    ],
    cover: PHOTOS.buyCover,
    shop: [
      { name: "All brands", href: "/brands" },
      { name: "Offers", href: "/offers" },
      { name: "Delivery", href: "/shipping-policy" },
    ],
    products: { heading: "Already in Pakistan", href: "/brands", filter: { sort: "featured" } },
    relatedTo: { categories: ["women", "men", "kids", "beauty"], brands: ["next", "m-and-s", "h-and-m", "river-island", "tu-clothing", "new-look", "burton", "debenhams", "matalan", "asos", "hollister", "gap", "esprit"] },
  },
  {
    slug: "winter-jacket-guide-pakistan",
    topic: "Winter",
    title: "Choosing a winter jacket for Pakistan's weather",
    metaTitle: "Winter Jacket Guide for Pakistan: Which Coat to Buy",
    description:
      "Padded, quilted, wool or denim? Which winter jacket suits Karachi, Lahore, Islamabad and the north, how to layer, and how to choose the right size.",
    summary:
      "For Karachi's mild winter a light jacket, fleece or denim jacket is enough. For Lahore and Islamabad, where nights get close to freezing, choose a padded or quilted jacket or a wool coat. For the north and hill stations, go for the warmest padded jacket you can find and layer underneath.",
    updated: "2026-12-14",
    sections: [
      {
        heading: "Match the jacket to where you'll wear it",
        list: [
          "Karachi and the coast: winters are mild, with cool evenings. A light jacket, a fleece, a denim or Harrington-style jacket or a knit is usually all you need.",
          "Lahore, Islamabad, Peshawar and Multan: days can be pleasant but nights and fog get cold, sometimes close to freezing. A padded or quilted jacket, or a wool-blend coat, is the practical choice.",
          "Murree, the northern areas and anywhere with snow: you need real insulation. A padded jacket with synthetic insulation (such as Thinsulate) or down, a hood, and layers underneath.",
        ],
        photo: PHOTOS.winterWhere,
      },
      {
        heading: "The main types of winter jacket",
        list: [
          "Padded (puffer) jackets: filled with synthetic insulation or down; the warmest for their weight, and easy to wear every day.",
          "Quilted jackets: thinner padding stitched in a pattern; good for cold mornings and for layering under a coat in the north.",
          "Wool and wool-blend coats: smart enough for the office and weddings, warm in dry cold. Longer coats keep more of you warm.",
          "Fleece: soft, light and warm for its weight; ideal under a jacket or on its own in Karachi.",
          "Denim and Harrington jackets: for mild days and evenings rather than real cold.",
        ],
        photo: PHOTOS.winterTypes,
      },
      {
        heading: "Getting the size right",
        paragraphs: [
          "Try a winter jacket on over the kind of layer you'll wear underneath, such as a jumper or a sweatshirt. If you're between sizes and plan to layer, size up. Check that you can lift your arms without the sleeves riding far up your wrists, and that it zips or buttons without pulling across the chest. Our [size guide](/guides/uk-size-guide-pakistan) explains UK sizes.",
        ],
      },
      {
        heading: "Looking after it",
        paragraphs: [
          "Follow the care label. Most padded jackets can be washed gently and should be dried completely so the filling doesn't clump; wool coats usually need dry cleaning. Store them hung up and dry through the summer.",
        ],
        photo: PHOTOS.winterCare,
      },
    ],
    faqs: [
      {
        q: "Is a padded jacket enough for Lahore and Islamabad?",
        a: "For most people, yes: a good padded or quilted jacket over a jumper handles the coldest nights in both cities.",
      },
      {
        q: "What should I wear in Murree or the northern areas?",
        a: "A warm padded jacket, ideally with a hood, over layers (a thermal or T-shirt, then a jumper or fleece). Add gloves and a hat when it snows.",
      },
      {
        q: "Should I size up for a winter jacket?",
        a: "If you'll wear thick layers underneath, often yes. Compare your chest measurement with the size chart on the product page.",
      },
    ],
    cover: PHOTOS.winterCover,
    shop: [
      { name: "Winter collection", href: "/collections/winter" },
      { name: "Men's coats & jackets", href: "/collections/men-coats-and-jackets" },
      { name: "Women's coats & jackets", href: "/collections/women-coats-and-jackets" },
    ],
    products: { heading: "Winter coats and jackets", href: "/collections/winter", filter: { categorySlug: "winter", sort: "featured" } },
    relatedTo: { categories: ["winter", "men-coats-and-jackets", "women-coats-and-jackets", "men-suits-jackets", "men-tops-hoodies"], brands: ["racing-green", "lee-cooper", "ellos", "david-barry", "burton"] },
  },
  {
    slug: "how-to-spot-fake-makeup",
    topic: "Beauty",
    title: "How to spot fake makeup (Maybelline, L'Oréal, NYX and more)",
    metaTitle: "How to Spot Fake Makeup: Maybelline, L'Oréal, NYX",
    description:
      "Check the packaging, batch code, expiry symbol, shade name and price to make sure your Maybelline, L'Oréal, NYX or Rimmel makeup is original.",
    summary:
      "Original makeup comes sealed in sharp, correctly spelt packaging with a batch code, an ingredients list and an expiry or \"period after opening\" symbol. The shade name and number match the brand's own website. Prices far below the usual are the biggest warning sign.",
    updated: "2026-12-14",
    sections: [
      {
        heading: "Why it matters",
        paragraphs: [
          "Fake makeup isn't just a waste of money. Because nobody checks how it's made, it can contain ingredients that irritate the skin or eyes, or that are unsafe. With products you put on your lips and around your eyes, it's worth a minute's checking.",
        ],
        photo: PHOTOS.makeupWhy,
      },
      {
        heading: "The checklist",
        list: [
          "Packaging: sharp printing, correct spelling, the logo exactly as on the brand's website, and a seal or shrink-wrap where the brand uses one.",
          "Batch code: a short code printed or stamped on the product or box. Original products almost always have one.",
          "Expiry: a date, or the open-jar symbol with a number such as 12M (use within 12 months of opening).",
          "Ingredients: a full list on the box or product. A missing list is a warning sign.",
          "Shade name and number: look them up on the brand's own website. Fakes often use shades that don't exist.",
          "Texture and smell: an odd smell, separation or a colour that doesn't match the swatch are signs something is wrong.",
          "Price: a price far below what the product usually costs.",
        ],
        photo: PHOTOS.makeupChecklist,
      },
      {
        heading: "Buying makeup at Urban Lane",
        paragraphs: [
          "Our makeup comes from the brands' own ranges: Maybelline, L'Oréal, NYX, Rimmel, Max Factor, Barry M and others. Each product page lists the brand's own shade name (and number, where the brand uses one), so you can check it on the brand's website before you order. Browse [lips](/collections/beauty-lips), [face](/collections/beauty-face) and [eyes](/collections/beauty-eyes).",
        ],
        photo: PHOTOS.makeupShop,
      },
    ],
    faqs: [
      {
        q: "Where is the batch code on makeup?",
        a: "Usually printed or stamped on the bottom of the product, on the tube or on the box, often as a short mix of letters and numbers.",
      },
      {
        q: "What does 12M on makeup mean?",
        a: "It's the period after opening: use the product within 12 months of opening it. 6M means 6 months, 24M means 24 months.",
      },
      {
        q: "Can I return makeup?",
        a: "Yes, the same as everything we sell: returns are free within 14 days of delivery, as long as the item is unused and in its original packaging. See the Returns page for how to send it back.",
      },
    ],
    cover: PHOTOS.makeupCover,
    shop: [
      { name: "All beauty", href: "/collections/beauty" },
      { name: "Maybelline", href: "/brands/maybelline" },
      { name: "L'Oréal", href: "/brands/loreal" },
    ],
    products: { heading: "Original makeup", href: "/collections/beauty", filter: { categorySlug: "beauty", sort: "featured" } },
    relatedTo: {
      categories: ["beauty", "beauty-lips", "beauty-face", "beauty-eyes", "beauty-nails", "beauty-lashes"],
      brands: ["maybelline", "loreal", "nyx", "rimmel", "max-factor", "barry-m", "covergirl", "wet-n-wild", "miss-sporty", "sleek", "bourjois", "revlon"],
    },
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);

/** Minutes to read at about 200 words a minute (shown as "4 min read"). */
export function readMinutes(g: GuideArticle): number {
  const text = [
    g.summary,
    ...g.sections.flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.list ?? []), ...(s.table?.rows.flat() ?? [])]),
    ...g.faqs.flatMap((f) => [f.q, f.a]),
  ].join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 200));
}

/** A section's address within the page: "1. Look at the labels" → #look-at-the-labels. */
export const sectionAnchor = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/^\d+\.\s*/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The article shown large at the top of /guides: the winter guide from November to February, otherwise the first. */
export function featuredGuide(now: Date): GuideArticle {
  const month = now.getUTCMonth(); // 0 = January
  const winter = month >= 10 || month <= 1;
  return (winter && guideBySlug("winter-jacket-guide-pakistan")) || GUIDES[0];
}

/** "Keep reading" under an article: the next three guides in the list, wrapping round, so each is suggested equally. */
export function nextGuides(slug: string, count = 3): GuideArticle[] {
  const at = GUIDES.findIndex((g) => g.slug === slug);
  return Array.from({ length: Math.min(count, GUIDES.length - 1) }, (_, i) => GUIDES[(at + 1 + i) % GUIDES.length]);
}

/**
 * Guides to suggest on a collection or brand page, at most three. A sub-collection gets its parents' guides
 * too ("men-tops-polos" matches a guide listed for "men-tops" or "men"), closest match first.
 */
export function guidesFor(o: { category?: string; brand?: string }): GuideArticle[] {
  const score = (g: GuideArticle) => {
    let best = 0;
    if (o.brand && g.relatedTo.brands?.includes(o.brand)) best = 1000;
    for (const c of g.relatedTo.categories ?? []) {
      if (o.category && (o.category === c || o.category.startsWith(`${c}-`))) best = Math.max(best, c.length);
    }
    return best;
  };
  return GUIDES.map((g) => ({ g, s: score(g) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((x) => x.g);
}
