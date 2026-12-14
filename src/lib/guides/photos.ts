/**
 * Photos for the journal (/guides), from free photo libraries whose licences allow use in a shop: Burst
 * (Shopify's library), Kaboompics, StockSnap (CC0) and Wikimedia Commons (public domain, CC BY, CC BY-SA).
 * Each is credited under the photo, with the photographer and library linked to the photo's own page; where
 * the licence asks for credit (CC BY, CC BY-SA) the licence is named and linked too. The resized copies of
 * CC BY-SA photos stay under that same licence.
 *
 * Captions describe only what the photo shows, plus a point the article itself makes.
 *
 * Files live in /public/images/journal/<guide>/, resized from the library's original (WebP, quality 92):
 * covers 2400 px wide plus a 1200×630 JPEG for link previews, other photos up to 1600 px and never cropped.
 * When a cover's licence asks for credit, its 1200×630 copy carries the credit in one corner, because link
 * previews show the picture without the page. A replaced photo gets a new file name (-v2, -v3…), because
 * browsers keep pictures for 30 days (next.config.mjs).
 */

export type GuidePhoto = {
  /** Address under /public. */
  src: string;
  width: number;
  height: number;
  /** For screen readers: what the photo shows. */
  alt: string;
  /** One line under the photo. */
  caption?: string;
  /** Which part to keep when the photo is cropped (CSS object-position), e.g. "50% 35%". */
  position?: string;
  /** Covers: the 1200×630 copy shown when the article is shared (WhatsApp, Facebook). */
  share?: string;
  credit: {
    name: string;
    /** The photo's own page in the library. */
    sourceUrl: string;
    /** The library, e.g. "Kaboompics". */
    source: string;
    license: string;
    /** Only for licences that ask for credit (CC BY, CC BY-SA): linked in the credit line. */
    licenseUrl?: string;
  };
};

const burst = (name: string, page: string) => ({
  name,
  sourceUrl: `https://www.shopify.com/stock-photos/photos/${page}`,
  source: "Burst",
  license: "Burst licence",
});
const kaboompics = (page: string) => ({
  name: "Karolina Grabowska",
  sourceUrl: `https://kaboompics.com/photo/${page}`,
  source: "Kaboompics",
  license: "Kaboompics licence",
});
const stocksnap = (name: string, page: string) => ({
  name,
  sourceUrl: `https://stocksnap.io/photo/${page}`,
  source: "StockSnap",
  license: "CC0",
});
const commons = (name: string, file: string, license?: { name: string; url: string }) => ({
  name,
  sourceUrl: `https://commons.wikimedia.org/wiki/File:${file}`,
  source: "Wikimedia Commons",
  license: license?.name ?? "Public domain",
  licenseUrl: license?.url,
});

const ORIGINAL = "/images/journal/how-to-tell-original-uk-brand-clothes";
const SIZE = "/images/journal/uk-size-guide-pakistan";
const BUY = "/images/journal/buy-uk-brands-in-pakistan";
const WINTER = "/images/journal/winter-jacket-guide-pakistan";
const MAKEUP = "/images/journal/how-to-spot-fake-makeup";

export const PHOTOS = {
  // How to tell if UK-brand clothes are original
  originalCover: {
    src: `${ORIGINAL}/clothes-rail-hangers-v1.webp`,
    width: 2400,
    height: 1600,
    alt: "Hands looking through clothes on wooden hangers on a chrome rail, beside a bright window",
    caption: "Looking through a rail of clothes. Five simple checks help you tell whether a UK-brand piece is original.",
    position: "70% 55%",
    share: `${ORIGINAL}/clothes-rail-hangers-share-v1.jpg`,
    credit: burst("Matthew Henry", "two-hands-part-clothes-on-a-rack-against-a-sunny-shop-window"),
  },
  originalLabels: {
    src: `${ORIGINAL}/knit-collar-label-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "Close-up of a blank black label sewn inside the neck of a red knitted top, with its collar and a red button",
    caption: "A label sewn in at the neck. On originals the brand label is usually woven or neatly printed, with sharp, even lettering.",
    credit: kaboompics("43876/red-knitwear-neckline-with-dark-label-detail"),
  },
  originalStitching: {
    src: `${ORIGINAL}/gingham-blazer-seams-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "Close-up of a mustard and black gingham blazer front with a dark button, two pocket flaps and black lining",
    caption: "Pocket flaps and seams on a gingham blazer. On better-made clothes, checks and stripes usually line up at the seams.",
    credit: kaboompics("42409/gingham-blazer-front-view-pockets-and-button-detail"),
  },
  originalSeller: {
    src: `${ORIGINAL}/phone-photo-dress-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "Hands holding a smartphone to photograph a navy polka-dot dress hanging against a white wall",
    caption: "Photographing a dress on a phone. A trustworthy seller shows real photos of what it sells.",
    credit: kaboompics("20595/smartphone-framing-a-navy-dress-for-a-small-online-clothing-boutique"),
  },

  // UK clothing size guide for Pakistan
  sizeCover: {
    src: `${SIZE}/tape-measure-fabric-v1.webp`,
    width: 2400,
    height: 1600,
    alt: "A green tape measure marked in centimetres, looped across brown woven fabric in warm sunlight",
    caption: "A tape measure on woven fabric. Go by measurements, not the letter or number on the label.",
    share: `${SIZE}/tape-measure-fabric-share-v1.jpg`,
    credit: kaboompics("15247/green-tape-measure-looped-across-striped-and-knitted-fabric-for-sewing"),
  },
  sizeLetters: {
    src: `${SIZE}/size-divider-rail-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "Plain T-shirts in bright colours on white hangers, with a round size divider marked M on the rail",
    caption: "A size divider marks the Mediums on this rail, but one brand's Medium can be another brand's Small.",
    credit: burst("Matthew Henry", "colorful-t-shirts-on-clothing-rack-size-medium"),
  },
  sizeKids: {
    src: `${SIZE}/baby-outfit-hanger-v1.webp`,
    width: 1600,
    height: 1151,
    alt: "A baby's white shirt, waistcoat and trousers with a grey bow tie, on a hanger in a pale nursery",
    caption: "A baby's outfit on its hanger. UK brands size baby clothes by age, from newborn upwards.",
    credit: burst("Farah", "baby-white-tuxedo"),
  },
  sizeMeasure: {
    src: `${SIZE}/tailor-measuring-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "A tailor holds a yellow tape measure down a man's back and around his waist, over a striped shirt",
    caption: "A tailor measuring down the back and around the waist. At home, measure your waist at its narrowest part.",
    credit: commons("Sebastian Hoofs", "Bespoke_Tailor_is_taking_measurement.jpg", {
      name: "CC BY-SA 4.0",
      url: "https://creativecommons.org/licenses/by-sa/4.0/",
    }),
  },

  // How to buy UK brands in Pakistan
  buyCover: {
    src: `${BUY}/carnaby-street-sign-v1.webp`,
    width: 2400,
    height: 1600,
    alt: "A sequinned Union Jack sign spelling Carnaby, hanging above Carnaby Street in London",
    caption: "A sequinned Union Jack sign above Carnaby Street, one of London's shopping streets. From Pakistan, there are three ways to buy UK brands.",
    share: `${BUY}/carnaby-street-sign-share-v1.jpg`,
    credit: commons("Fred Romero", "London_-_Carnaby_Street_(1).jpg", { name: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/" }),
  },
  buyOnline: {
    src: `${BUY}/paying-online-card-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "Hands at a laptop, one holding a bank card, beside a leather wallet with dollar notes and a phone",
    caption: "Paying online by card. On a brand's own website you pay in pounds or dollars, with international delivery added.",
    credit: burst("Shopify Partners", "online-shopping"),
  },
  buyForwarder: {
    src: `${BUY}/parcel-packing-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "Hands placing a small twine-tied box into a larger cardboard shipping box lined with brown paper",
    caption: "A small parcel packed into a bigger box. Forwarders send UK orders on to Pakistan, charging by weight.",
    credit: burst("Sarah Pflug", "brown-packing-being-shipped"),
  },
  buyLocal: {
    src: `${BUY}/parcel-front-door-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "A woman in a cream jumper and long skirt holds a cardboard parcel at the front door of a brick house",
    caption: "A parcel at the front door. Stock that's already in Pakistan is delivered locally, with no customs charges to pay.",
    credit: burst("Matthew Henry", "package-arrived"),
  },

  // Choosing a winter jacket for Pakistan's weather
  winterCover: {
    src: `${WINTER}/parka-misty-hills-v1.webp`,
    width: 2400,
    height: 1596,
    alt: "A man in a yellow parka with a fur-trimmed hood pulled up, face in shadow, in front of misty forested hills",
    caption: "A parka with a fur-trimmed hood, against misty hills. How warm a jacket you need depends on where in Pakistan you'll wear it.",
    share: `${WINTER}/parka-misty-hills-share-v1.jpg`,
    credit: stocksnap("Stas Ovsky", "people-man-TLFJWQ6VCL"),
  },
  winterWhere: {
    src: `${WINTER}/malam-jabba-snow-v1.webp`,
    width: 1280,
    height: 960,
    alt: "Malam Jabba ski resort in Swat under snow, with a white hotel building, pine trees, a chairlift and mountains",
    caption: "Snow at Malam Jabba in Swat, in an older photo of the resort. Anywhere with snow, you need real insulation, a hood and layers underneath.",
    credit: commons("Waqas.usman", "Malam_Jabba_Ski_Resort.jpg"),
  },
  winterTypes: {
    src: `${WINTER}/puffer-jacket-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "A woman seen from behind in a glossy quilted puffer jacket and beanie, hands behind her head, looking across water",
    caption: "A padded (puffer) jacket: the warmest type for its weight, and easy to wear every day.",
    credit: stocksnap("Matthew Henry", "cold-weather-X2JAOBXVCX"),
  },
  winterCare: {
    src: `${WINTER}/wool-coat-dress-form-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "A flecked green tweed coat on a worn, patched dressmaker's form against a dark grey wall",
    caption: "A wool coat on a dressmaker's form. Wool coats usually need dry cleaning, so follow the care label.",
    credit: burst("Matthew Henry", "sewing-body-form-with-wool-coat"),
  },

  // How to spot fake makeup
  makeupCover: {
    src: `${MAKEUP}/foundation-powder-flatlay-v1.webp`,
    width: 2400,
    height: 1601,
    alt: "Flat lay of pressed powder with a fan brush, a pump bottle of foundation, loose powder jars and brushes on spilled beige foundation",
    caption: "Foundation, powder and brushes. A minute's checking helps make sure your makeup is original.",
    share: `${MAKEUP}/foundation-powder-flatlay-share-v1.jpg`,
    credit: burst("Shopify Photos", "makeup-powder-foundation-brushes"),
  },
  makeupWhy: {
    src: `${MAKEUP}/lipstick-swatches-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "A hand paints liquid lipstick onto an inner forearm next to a row of pink, red and plum test swatches",
    caption: "Testing lipstick shades on the arm. Anything you put on your lips or near your eyes is worth checking.",
    credit: kaboompics("10856/liquid-lipstick-applicator-beside-multicolor-arm-swatches-for-beauty-reviews"),
  },
  makeupChecklist: {
    src: `${MAKEUP}/open-jar-12m-symbol-v1.webp`,
    width: 1600,
    height: 1200,
    alt: "Close-up of a lotion bottle label showing the open-jar symbol marked 12M, a barcode and two packaging symbols",
    caption: "The open-jar symbol on a lotion bottle: 12M means use within 12 months of opening.",
    credit: commons("Trounce", "4_PAO_12M_2007-07-12.jpg", { name: "CC BY-SA 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0/" }),
  },
  makeupShop: {
    src: `${MAKEUP}/lipsticks-marble-v1.webp`,
    width: 1600,
    height: 1067,
    alt: "Open lipsticks in reds, pinks, corals and berry shades standing upright on grey marble, seen from above",
    caption: "Lipsticks in reds, pinks and corals. Our product pages use the brand's own shade names, so you can look them up.",
    credit: burst("Shopify Photos", "lipstick-from-above"),
  },
} satisfies Record<string, GuidePhoto>;
