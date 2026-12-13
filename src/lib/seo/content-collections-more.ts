import type { Guide } from "./content";

/** Buying guides for the remaining collection pages (see content.ts for the rules). */
export const MORE_CATEGORY_GUIDES: Record<string, Guide> = {
  // ---------- Seasonal ----------
  winter: {
    intro: "{count} coats, jackets, hoodies and jumpers for the cold months from {brands}, from {from}.",
    sections: [
      {
        heading: "Winter coats and jackets in Pakistan",
        paragraphs: [
          "This collection gathers the warm layers from across the shop: padded and quilted jackets, Harrington and denim jackets, hoodies and jumpers for men, and smart buttoned coats for women, including wool. They are made for British winters, which are close to what Islamabad, Lahore and the northern areas see from December to February.",
          "For Karachi's milder winter, a Harrington, denim jacket or hoodie is usually enough. For the north, or late evenings at outdoor weddings, look at the padded jackets and long coats.",
        ],
      },
    ],
  },

  // ---------- Women ----------
  "women-tops": {
    intro: "{count} tops and T-shirts from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's tops and T-shirts from UK brands",
        paragraphs: [
          "Everyday jersey tops, crew-neck T-shirts, crop tops and peplum tops from UK high-street labels. T-shirt multipacks are handy basics to wear under a shirt or jacket, while a printed peplum top dresses up jeans for a day out.",
          "Jersey is soft and stretchy, so it stays comfortable in warm weather; each product's details give the exact fabric. Tops follow UK dress sizes: UK 10 is EU 38 and US 6, and UK 12 is EU 40 and US 8.",
        ],
      },
    ],
  },
  "women-trousers-jeans": {
    intro: "{count} pairs of women's jeans from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's jeans: skinny, tapered and stretch",
        paragraphs: [
          "Skinny jeans in black and blue denim, stretch styles that move with you, and tapered jeans with an elasticated waist for an easy fit. Skinny jeans sit neatly under kurtas and long tops, while coloured denim gives a brighter look for summer.",
          "Jeans use UK sizes (UK 10 is EU 38 and US 6), often followed by a leg length such as Regular or Long. Stretch denim gives a little with wear, so your usual size is a good starting point.",
        ],
      },
    ],
  },
  "women-trousers-jeggings": {
    intro: "Jeggings from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's jeggings",
        paragraphs: [
          "Jeggings look like skinny jeans but feel like leggings: a denim-look stretch fabric that's close-fitting from hip to ankle. They're comfortable for long days, travel and errands, and sit smoothly under a long kurta or tunic.",
          "Mid-rise styles sit just below the navel, and 'slimming' styles use a firmer fabric for a smoother line. Sizes follow UK dress sizes: UK 14 is EU 42 and US 10, and UK 16 is EU 44 and US 12.",
        ],
      },
    ],
  },
  "women-activewear": {
    intro: "Activewear for the gym, yoga and walks, from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's activewear and gym wear",
        paragraphs: [
          "Workout pieces from UK high-street sportswear ranges, such as crop tops with built-in support for the gym, yoga, Pilates or a brisk walk in the park.",
          "Check the impact level in the product name. Low impact suits yoga and walking, medium impact suits gym classes and cycling, and high impact is meant for running. Light, stretchy fabrics that dry quickly are the ones to look for in Pakistan's heat.",
        ],
      },
    ],
  },
  "women-activewear-tops": {
    intro: "{count} workout tops and sports crop tops from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's gym tops and sports crop tops",
        paragraphs: [
          "A sports crop top works as both a top and a support layer, so you can train in it on its own or throw a loose T-shirt over it. A crossback design keeps the straps in place while you move and leaves your shoulders free.",
          "Take your usual size for a snug fit: a crop top that feels loose won't give much support. If you exercise outdoors in summer, go early or late in the day and choose lighter colours, which stay cooler in the sun.",
        ],
      },
    ],
  },
  "women-loungewear": {
    intro: "Pyjama bottoms and loungewear from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's loungewear for relaxing at home",
        paragraphs: [
          "Loungewear is clothing made for comfort at home: soft pyjama bottoms and easy pieces you can wear all evening and sleep in too. Mix-and-match styles let you pair the bottoms with a T-shirt you already own.",
          "In Pakistan's summer, lightweight cotton is the cooler choice; in winter, full-length legs keep you warmer on cold nights. Sizes follow UK dress sizes (UK 8 is EU 36 and US 4), and each product page lists the sizes left.",
        ],
      },
    ],
  },
  "women-loungewear-pyjamas": {
    intro: "Pyjamas and pyjama bottoms from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's pyjamas and pyjama bottoms",
        paragraphs: [
          "Check and printed pyjama bottoms to wear with your own T-shirt or a matching top, for sleeping, lazy weekends or a quiet evening in. Buying the bottoms on their own is a simple way to refresh your nightwear without replacing whole sets.",
          "Pyjama bottoms usually have an elasticated or drawstring waist, which makes the fit forgiving. If you like extra room for sleeping, choose one UK size up; the product photos show the length and the print.",
        ],
      },
    ],
  },
  "women-nightwear": {
    intro: "Pyjama sets, short sets and chemises from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's nightwear and pyjamas in Pakistan",
        paragraphs: [
          "Long-leg pyjama sets, shirt-style pyjamas, T-shirt and shorts sets, and lace-trimmed satin chemises from UK labels. Cotton and jersey sets are the comfortable pick for hot nights, while a satin slip or chemise is a popular addition to a bridal trousseau.",
          "Nightwear follows UK dress sizes. Most people like a little room when sleeping, so if you're between two sizes, the larger one is the safer choice.",
        ],
      },
    ],
  },
  "women-nightwear-pyjama-sets": {
    intro: "{count} pyjama sets from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's pyjama sets: long and short",
        paragraphs: [
          "Matching pyjama sets in florals, spots, stars, checks and stripes: button-up shirt sets, T-shirt and long-leg sets, and shorts sets, some with a matching scrunchie.",
          "Shorts sets keep you cool in May and June, while full-length sets suit winter nights in Lahore or Islamabad. Cotton and jersey feel soft against the skin and are easy to wash. Sizing follows UK dress sizes, so UK 12 is EU 40 and US 8.",
        ],
      },
    ],
  },
  "women-nightwear-slips": {
    intro: "Satin slips and chemises from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's satin slips and chemises",
        paragraphs: [
          "A chemise is a short, slip-style nightdress with thin straps, often in satin with lace trim. It's light to sleep in on warm nights and feels special, which is why many brides include one in their trousseau or a wedding gift set.",
          "Satin is the smooth, glossy weave; most high-street satin is polyester, as the product details show. Wash it gently on a cool cycle or by hand to keep the sheen. A slightly loose fit drapes better than a tight one.",
        ],
      },
    ],
  },
  "women-accessories": {
    intro: "Sunglasses, bags and accessories for women from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's accessories: sunglasses and bags",
        paragraphs: [
          "Oversized aviators, cat-eye, round and frameless sunglasses, and grab bags with top handles, from Debenhams and other UK high-street names.",
          "Accessories are an easy way to update an outfit with no clothing sizes to worry about, and they make simple gifts. Statement sunglasses work for summer road trips and daytime functions alike, while a structured grab bag carries your essentials to the office or a dinner.",
        ],
      },
    ],
  },
  "women-accessories-bags-and-purses": {
    intro: "Handbags and purses from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's handbags and grab bags",
        paragraphs: [
          "Grab bags are compact, structured handbags with short top handles, made to carry by hand or over the arm. They hold a phone, purse, keys and makeup, and suit office days, dinners and dholkis.",
          "Faux leather is light and easy to wipe clean, which makes it practical for everyday use. Check the product photos and details for the size, the type of closure and whether a longer shoulder strap is included.",
        ],
      },
    ],
  },
  "women-accessories-sunglasses": {
    intro: "{count} pairs of women's sunglasses from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's sunglasses in Pakistan",
        paragraphs: [
          "Oversized aviators, flat-top styles, cat-eye frames, round tortoiseshell and rimless square shades from UK high-street brands.",
          "As a rough guide, round and cat-eye frames soften a square or angular face, while aviators and square frames balance a round or heart-shaped face. Oversized lenses cover more of the eye area against the glare on long summer drives. The product photos show the frame colour and lens tint before you order.",
        ],
      },
    ],
  },

  // ---------- Women: lingerie ----------
  "women-lingerie-knickers": {
    intro: "Briefs, high-leg knickers and knicker shorts, mostly in multipacks, from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's knickers and multipacks",
        paragraphs: [
          "Full briefs, bikini briefs, high-leg knickers, knicker shorts and Brazilian cuts from UK names such as Debenhams and Tu Clothing, in cotton, microfibre and lace. A five-pack gives you most of a week's worth in one order.",
          "No-VPL (no visible panty line) styles are made to sit smoothly under fitted trousers and dresses, and knicker shorts give extra coverage under skirts.",
        ],
      },
    ],
    faqs: [
      {
        q: "What size knickers should I buy?",
        a: "Knickers follow UK dress sizes, so choose the same size as your trousers or skirts: UK 10 is EU 38 and US 6, and UK 12 is EU 40 and US 8. Some packs use S, M and L instead; the product page shows which.",
      },
    ],
  },
  "women-lingerie-knickers-briefs": {
    intro: "Full briefs and bikini briefs from {brands}, from {from}.",
    sections: [
      {
        heading: "Women's briefs: full and bikini",
        paragraphs: [
          "Full briefs sit at or near the waist and cover the whole bottom, so they stay in place and are less likely to show under trousers. Bikini briefs sit lower on the hip with less coverage.",
          "They come in five-packs of cotton, microfibre and lace, in prints such as florals, paisley, hearts and animal print. Cotton is comfortable for daily wear in the heat, while microfibre feels smoother under fitted clothes. Briefs follow UK dress sizes, for example 10, 12 or 14.",
        ],
      },
    ],
  },
  "women-lingerie-knickers-high-leg": {
    intro: "High-leg knickers from {brands}, from {from}.",
    sections: [
      {
        heading: "High-leg knickers",
        paragraphs: [
          "High-leg knickers are cut higher on the hip than a standard brief, which leaves the top of the thigh free and makes the legs look longer. They cover more at the back than a bikini brief, with a lighter shape than full briefs.",
          "Here they come in five-packs in natural tones, butterfly and paisley prints and leopard spot, so one order covers the week. Choose your usual UK dress size (8, 10, 12 and up).",
        ],
      },
    ],
  },
  "women-lingerie-bras-padded": {
    intro: "{count} padded and lightly padded bras from {brands}, from {from}.",
    sections: [
      {
        heading: "Padded bras: lightly padded, moulded and plunge",
        paragraphs: [
          "Lace bras with light padding, moulded-cup and longline styles, plunge and strapless bras, in both wired and non-wired versions. Padding gives a smooth, rounded shape and stops lace or seams showing through thin fabrics such as lawn and chiffon.",
          "Lightly padded bras add shape without much extra size. Plunge bras have a low centre for V-necks, and strapless bras suit sleeveless and off-shoulder outfits.",
        ],
      },
    ],
    faqs: [
      {
        q: "The cups fit but the band feels tight. What size should I try?",
        a: "Go up one band size and down one cup, for example from 34B to 36A. This is called a sister size: the cup holds about the same volume, but the band is looser.",
      },
    ],
  },
  "women-lingerie-bras-non-wired": {
    intro: "Non-wired and wireless bras from {brands}, from {from}.",
    sections: [
      {
        heading: "Non-wired bras for everyday comfort",
        paragraphs: [
          "Non-wired bras support you through the cut, band and fabric instead of an underwire, so there's nothing to dig in. You'll find lace triangle bras, soft modal-blend styles and fuller wireless bras made for extra support.",
          "Many women keep a non-wired bra for long days at home, travel and the hottest months, when an underwire can feel uncomfortable.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is a non-wired bra supportive enough?",
        a: "For many sizes, yes. Styles with a wider band, side panels and fuller cups give the most support; triangle shapes are lighter and suit smaller cups.",
      },
    ],
  },
  "women-lingerie-bras-full-cup": {
    intro: "Full-cup bras from {brands}, from {from}.",
    sections: [
      {
        heading: "Full-cup bras for support and coverage",
        paragraphs: [
          "A full-cup bra covers the whole breast, holding everything in place for a smooth shape under fitted kameez and T-shirts. It suits fuller busts and anyone who prefers coverage and support to a low cut.",
          "Cotton-rich full-cup bras with lace trims, such as those from M&S, are soft enough for everyday wear in warm weather.",
        ],
      },
    ],
    faqs: [
      {
        q: "How do UK bra sizes work?",
        a: "The number is the band, measured around your ribcage just under the bust: 32, 34, 36 and so on, the same numbers used in Pakistan. The letter is the cup, in the UK order A, B, C, D, DD, E, F, FF, G. European sizes give the band in centimetres, so a UK 34 is an EU 75.",
      },
    ],
  },
  "women-lingerie-bras-sports-bra": {
    intro: "Sports bras from {brands}, from {from}.",
    sections: [
      {
        heading: "Sports bras for gym, yoga and walking",
        paragraphs: [
          "Wire-free sports bras hold you steady while you exercise, and some come in two-packs. Low-impact styles are made for yoga, Pilates and walking; for running, aerobics or badminton, look for a medium- or high-impact bra with firmer support.",
          "A sports bra should feel snug. If you can pull the band more than a couple of centimetres away from your back, try the smaller size.",
        ],
      },
    ],
  },
  "women-lingerie-bras-bralettes": {
    intro: "Bralettes from {brands}, from {from}.",
    sections: [
      {
        heading: "Lace bralettes and soft bras",
        paragraphs: [
          "A bralette is a soft, wire-free bra, often in lace, made for comfort and pretty enough to peep out from a neckline. Some have removable pads or a longline band that reaches down towards the waist, and smoothing styles give a sleek line under T-shirts.",
          "Bralettes give light support, so they suit smaller to medium busts for everyday wear, and anyone who wants a soft layer for lazy days at home.",
        ],
      },
    ],
    faqs: [
      {
        q: "How are bralettes sized?",
        a: "Some come in S, M and L and others in band and cup sizes, as each product page shows. With S to L sizing, go by your band size and choose the larger size if you're between two.",
      },
    ],
  },

  // ---------- Men ----------
  "men-tops-polos": {
    intro: "{count} polo shirts from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's polo shirts",
        paragraphs: [
          "Short-sleeved cotton piqué polos in plain and tipped styles, zip-neck polos and grandad-collar tops, including organic cotton polos from Esprit. Piqué has a textured weave that lets air through.",
          "A polo is smarter than a T-shirt and cooler than a shirt, so it works for casual Fridays, family lunches and weekend cricket. Polos are sized by chest; regular fits leave room at the waist, while slim fits sit closer to the body.",
        ],
      },
    ],
  },
  "men-tops-hoodies": {
    intro: "Hoodies and jumpers for men from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's hoodies and jumpers",
        paragraphs: [
          "Jersey hoodies in colours such as burgundy and green, and cotton jumpers for a smarter layer. A hoodie is the easy choice for winter mornings, evening walks and travel, and a plain jumper over a shirt collar looks right at the office.",
          "Either one is enough on its own for a Karachi winter, and both go under a jacket in Islamabad or Lahore. Hoodies are sized by chest (S to XL); go up one size if you like a roomy fit.",
        ],
      },
    ],
  },
  "men-tops-shirts-formal": {
    intro: "{count} formal shirts from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's formal shirts in Pakistan",
        paragraphs: [
          "Slim-fit formal shirts with single (button) cuffs in plain colours, stripes, checks and textured weaves, including pure cotton shirts from M&S and two-packs from Next. Single cuffs fasten with buttons, so you don't need cufflinks.",
          "Plain and textured shirts are the safest choice under a suit or for meetings; stripes and checks look good on their own with formal trousers. Pure cotton breathes in the heat, and a slim fit looks neat tucked in under a jacket.",
        ],
      },
    ],
    faqs: [
      {
        q: "How are men's formal shirts sized?",
        a: "Usually by collar size in inches (15, 15½, 16, 16½…), sometimes with a sleeve length as well; some use S, M and L instead. To find your collar size, measure around the base of your neck and add half an inch.",
      },
    ],
  },
  "men-tops-shirts-casual": {
    intro: "{count} casual shirts from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's casual shirts: checks, Oxfords and linen",
        paragraphs: [
          "Short-sleeved check and stripe shirts for summer, long-sleeved gingham Oxford shirts, rugby shirts and linen-rich shirts for the hottest weeks. Oxford cloth is a sturdy, soft cotton that looks good with the sleeves rolled up.",
          "A short-sleeved shirt worn untucked over chinos or shorts is relaxed but still smarter than a T-shirt. Casual shirts come in slim and regular fits, sized S to XL by chest; slim sits closer to the body, regular gives more room.",
        ],
      },
    ],
  },
  "men-trousers-cargo": {
    intro: "{count} pairs of cargo trousers from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's cargo trousers",
        paragraphs: [
          "Cargo trousers in khaki, green, brown and charcoal, with deep side pockets for your phone, wallet and keys. Washed cotton cargos have a softer, lived-in feel, and slim and skinny fits keep the shape neat rather than baggy.",
          "Wear them with a T-shirt and trainers for travel, university or weekends. Some styles also come in Big and Tall cuts. Waist sizes are in inches, followed by a leg length.",
        ],
      },
    ],
  },
  "men-trousers-formal-pants": {
    intro: "Formal and smart trousers for men from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's formal trousers for office and events",
        paragraphs: [
          "Smart trousers in grey and navy checks and tartans, including skinny fits, to wear with a formal shirt or blazer. A check trouser adds interest to a plain shirt for the office, a dinner or a mehndi; keep the shirt and shoes simple for the sharpest look.",
          "Formal trousers are sized by waist in inches with a leg length (S, R or L). For a neat finish, the hem should just touch the top of your shoe.",
        ],
      },
    ],
  },
  "men-trousers-relaxed-fit": {
    intro: "Relaxed and straight-leg trousers for men from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's relaxed-fit and straight-leg trousers",
        paragraphs: [
          "A relaxed or straight cut gives more room through the thigh and leg than a slim fit, which many men find easier to wear through a long, hot day. Here you'll find grey and stone trousers, field trousers and linen-rich straight-leg styles.",
          "Linen blends breathe well in summer, though they crease more than cotton. Pair them with a polo or casual shirt. With a relaxed cut, take your usual waist size rather than sizing up.",
        ],
      },
    ],
  },
  "men-trousers-shorts": {
    intro: "{count} pairs of men's shorts from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's chino shorts",
        paragraphs: [
          "Chino shorts in navy, black, light grey, blue and burgundy, many from Burton in organic cotton, plus two-packs. They're the summer version of chinos: neat enough for a café or the beach with a polo or linen shirt, and much cooler than trousers on 40°C days.",
          "Shorts are sized by waist in inches, just like trousers, so choose the waist you'd wear in jeans.",
        ],
      },
    ],
  },
  "men-trousers-joggers": {
    intro: "Joggers for men from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's joggers",
        paragraphs: [
          "Joggers with an elasticated waistband, including two-packs in black and grey and cargo joggers with zip pockets that keep your phone and keys secure on the move.",
          "They're made for the gym, lounging at home, long flights and road trips, and a cargo style can be dressed up a little with a clean T-shirt and trainers. Joggers are usually sized S to XL; if you like them loose, take one size up.",
        ],
      },
    ],
  },
  "men-suits-jackets": {
    intro: "{count} suit jackets and blazers from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's suit jackets and blazers",
        paragraphs: [
          "Plain and check suit jackets in navy, charcoal, grey and bright blue, in skinny, slim and tailored fits. Wear one with its matching trousers as a full suit, or as a blazer over chinos and an open-collar shirt for dinners and mehndi functions.",
          "Jackets are sized by chest in inches with a length: 40R is a 40-inch chest with a regular length, S is short and L is long. Measure around the fullest part of your chest with your arms down.",
        ],
      },
    ],
    faqs: [
      {
        q: "Which fit should I choose: skinny, slim or tailored?",
        a: "Skinny is the closest cut, slim is close-fitting with a little more room, and tailored sits between slim and regular. If you have broad shoulders or want room to move, tailored is the most forgiving of the three.",
      },
    ],
  },
  "men-suits-trousers": {
    intro: "Suit trousers and tuxedo trousers from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's suit trousers",
        paragraphs: [
          "Suit trousers sold separately from the jacket, so you can choose the waist and leg that fit you. You'll find slim-fit suit trousers in patterned fabrics such as puppytooth, and black tuxedo trousers with contrast tape down the leg for formal dinners and walima receptions.",
          "Sizes are the waist in inches plus a leg length (S, R or L). For a matching suit, most men take a trouser waist about six inches smaller than their jacket size, for example a 40R jacket with 34R trousers.",
        ],
      },
    ],
  },
  "men-underwear": {
    intro: "Briefs, trunks and boxers from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's underwear: briefs, trunks and boxers",
        paragraphs: [
          "Three styles to choose from. Briefs sit higher on the leg and give the most support; trunks are a short, close-fitting boxer shape; woven boxers are loose, like shorts, and let air move, which many men prefer in Pakistan's summer.",
          "Many styles here are stretch cotton, such as M&S's Cool & Fresh briefs. Underwear is sized S, M, L and XL by waist, so pick the size that matches your trouser waist.",
        ],
      },
    ],
  },
  "men-underwear-briefs": {
    intro: "Men's briefs from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's cotton stretch briefs",
        paragraphs: [
          "Briefs are the classic close-fitting style with no leg, giving firm support for long days at work or the gym. You'll find cotton stretch briefs in plain colours, marls and stripes, including M&S's Cool & Fresh range.",
          "Cotton lets the skin breathe, which matters in humid weather, and a little stretch helps them move with you. Choose by waist size; if you're between two, the larger one is usually more comfortable.",
        ],
      },
    ],
  },
  "men-underwear-trunks": {
    intro: "Men's trunks, often in multipacks, from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's trunks",
        paragraphs: [
          "Trunks are a fitted short-leg style that sits between briefs and boxers: more coverage on the thigh than a brief, without the loose fabric of a boxer. That makes them less likely to bunch up under slim trousers and jeans.",
          "Cotton trunks are comfortable for everyday wear in warm weather, and a multipack is a simple way to refresh your drawer in one go. Sizes run S to XL by waist.",
        ],
      },
    ],
  },
  "men-underwear-boxers": {
    intro: "Men's boxers from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's woven boxer shorts",
        paragraphs: [
          "Woven boxers are loose and cut like small shorts, with an elasticated waistband. Because the fabric doesn't cling, air moves freely, so they're a comfortable choice for Pakistan's hot, humid months and for sleeping.",
          "Woven cotton is crisp rather than stretchy, so choose your true waist size rather than going down one. Buying a multipack lets you rotate them through the week.",
        ],
      },
    ],
  },
  "men-nightwear": {
    intro: "Pyjamas and loungewear for men from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's nightwear and loungewear in Pakistan",
        paragraphs: [
          "Comfortable pieces for sleeping and relaxing at home from UK high-street labels, from classic pyjamas to T-shirt-and-shorts lounge sets with contrast tipping. A lounge set is neat enough to wear around the house when guests drop by.",
          "Nightwear makes a thoughtful gift for a father, husband or brother. If you're unsure of his size, go one size up, since a roomy fit is fine for sleeping.",
        ],
      },
    ],
  },
  "men-nightwear-pyjama-sets": {
    intro: "{count} pyjama and lounge sets for men from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's pyjama sets and lounge sets",
        paragraphs: [
          "Two-piece sets with a top and matching bottoms, in short and long lengths, with palm prints, polka dots, stripes and checks. Some come as two-packs, so one can be worn while the other is in the wash.",
          "Shorts sets are comfortable through Pakistan's long summer, while full-length bottoms suit the cooler months. Tops are sized by chest (S, M, L, XL).",
        ],
      },
    ],
  },
  "men-accessories": {
    intro: "Sunglasses, caps, wallets and more for men from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's accessories: sunglasses, caps and wallets",
        paragraphs: [
          "The finishing touches from UK high-street brands: aviator, wayfarer and retro sunglasses, flat caps and sporty caps, and leather wallets and cardholders.",
          "Sunglasses and a cap are practical buys for bright Pakistani summers, and a slim leather wallet or cardholder is an easy gift for Eid or a birthday. Each product page shows the colour and the details of the frame or material.",
        ],
      },
    ],
  },
  "men-accessories-sunglasses": {
    intro: "{count} pairs of men's sunglasses from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's sunglasses: aviators, wayfarers and retro frames",
        paragraphs: [
          "Classic aviators, wayfarers, retro club-style frames and slim tinted sunglasses in black, brown tortoiseshell and grey. Aviators and club frames suit most face shapes; wayfarers balance a rounder face, and slim rectangular frames work on longer faces.",
          "Lightly tinted lenses are more about style than strong sun, so for driving in the midday summer glare, a darker lens is the practical choice. Each product's photos show the frame colour and lens tint.",
        ],
      },
    ],
  },
  "men-accessories-hats": {
    intro: "Caps and hats for men from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's caps and flat caps",
        paragraphs: [
          "Flat caps in green and stone, and sporty caps with mesh panels or a logo on nylon. A flat cap is a British classic that adds polish to a jacket or knit in the cooler months.",
          "A mesh-panel cap is lighter and lets heat escape on sunny days outdoors. Pick a colour that echoes something in your outfit, such as stone with chinos. Check the product details for the size, or whether the cap is one size.",
        ],
      },
    ],
  },
  "men-accessories-wallets": {
    intro: "Wallets and cardholders for men from {brands}, from {from}.",
    sections: [
      {
        heading: "Men's leather wallets and cardholders",
        paragraphs: [
          "Leather bifold wallets, folded cardholders and coin wallets from brands such as French Connection and Ben Sherman. A bifold holds notes, cards and your CNIC in one place; a cardholder is slimmer and fits a front trouser pocket, handy if you mostly pay by card or phone.",
          "A coin wallet keeps loose change together. Wallets are an easy gift for Eid, a graduation or a birthday, with no size to get wrong.",
        ],
      },
    ],
  },

  // ---------- Kids ----------
  "kids-boys-2-8-yrs-tops": {
    intro: "{count} T-shirts, vests and tops for boys from {brands}, from {from}.",
    sections: [
      {
        heading: "Boys' T-shirts and tops",
        paragraphs: [
          "Printed T-shirts with dinosaurs, sharks, boats and slogans, plain multipacks, Henley tops and five-packs of sleeveless vests. Multipacks give a fresh top for every day of the week, and the vests stay cool in the heat, on their own or under a shirt.",
          "Sizes go by age, such as 3–4 or 5–6 years. H&M also gives the height in cm (110 cm is about 4–5 years), so measure your son if he's tall for his age.",
        ],
      },
    ],
  },
  "kids-boys-2-8-yrs-trousers-and-shorts": {
    intro: "Shorts and trousers for boys from {brands}, from {from}.",
    sections: [
      {
        heading: "Boys' shorts and trousers",
        paragraphs: [
          "Pull-on cotton trousers in multipacks and printed shorts with elasticated waists that boys can manage on their own. Shorts are everyday wear for most of the year in Pakistan, while full-length trousers are useful for cooler mornings, mosque visits and the winter months.",
          "Sizes go by age in years. H&M also prints the height in cm, so a 98 cm label fits roughly 2–3 years.",
        ],
      },
    ],
  },
  "kids-girls-2-8-yrs-tops": {
    intro: "{count} T-shirts, blouses and tops for girls from {brands}, from {from}.",
    sections: [
      {
        heading: "Girls' T-shirts, blouses and tops",
        paragraphs: [
          "Unicorn, floral, tropical and spotted prints, slogan T-shirts, blouses in multipacks and sleeveless vests for hot days. Plain and patterned tops mix easily with leggings, shorts and skirts, so a few multipacks go a long way.",
          "Many are soft cotton jersey, which is gentle on skin and easy to wash after a day of play. Choose by age, going up a range if she's near the top of hers.",
        ],
      },
    ],
  },
  "kids-girls-2-8-yrs-trousers-and-shorts": {
    intro: "Shorts and trousers for girls from {brands}, from {from}.",
    sections: [
      {
        heading: "Girls' shorts and trousers",
        paragraphs: [
          "Striped jersey trousers, spotted shorts and pull-on trousers in multipacks, in soft cotton that's easy to run, climb and play in. Jersey trousers pair well with a long top or kurti for family visits, and shorts are comfortable for summer afternoons at home.",
          "To check the size, compare your daughter's height with the cm on H&M labels: 104 cm is about 3–4 years and 116 cm about 5–6 years.",
        ],
      },
    ],
  },
  "kids-girls-2-8-yrs-sets": {
    intro: "{count} matching sets for girls from {brands}, from {from}.",
    sections: [
      {
        heading: "Girls' two-piece sets",
        paragraphs: [
          "Two-piece cotton sets with a printed top and matching bottoms, in florals, cats and characters such as Harry Potter. A set takes the guesswork out of getting dressed and makes a ready-made gift for a birthday or Eid.",
          "Cotton jersey is soft and stretchy, so it's comfortable for long car journeys and play. If your daughter is between two sizes, the larger set will still fit next season.",
        ],
      },
    ],
  },
  "kids-baby-girls-0-24m-tops": {
    intro: "{count} bodysuits, T-shirts and tops for baby girls from {brands}, from {from}.",
    sections: [
      {
        heading: "Baby girls' tops and bodysuits (0–24 months)",
        paragraphs: [
          "Short- and long-sleeved bodysuits, rompers, T-shirt multipacks and matching top-and-bottom sets in floral, fruit and character prints, including Minnie Mouse and Hey Duggee. Bodysuits fasten with poppers between the legs, so they stay tucked in and make nappy changes quick.",
          "For newborns in summer, a sleeveless or short-sleeved cotton bodysuit is the easiest everyday layer.",
        ],
      },
    ],
    faqs: [
      {
        q: "What age does 0–24 months cover?",
        a: "Newborn to two years. Sizes come in smaller steps, usually 0–3, 3–6, 6–9, 9–12, 12–18 and 18–24 months, and some brands also have newborn or 'up to 1 month' sizes for the first weeks.",
      },
    ],
  },
  "kids-baby-boys-0-24m-tops": {
    intro: "{count} bodysuits, T-shirts and rompers for baby boys from {brands}, from {from}.",
    sections: [
      {
        heading: "Baby boys' tops and bodysuits (0–24 months)",
        paragraphs: [
          "Packs of T-shirts with whales, elephants, dinosaurs and sharks, striped and plain bodysuits, T-shirt rompers, and shirt-and-shorts sets for special days. Multipacks of three to five tops mean fewer washes in a busy week.",
          "Babies grow fastest in their first year, so many parents buy the next size up (for example 6–9 months for a 5-month-old) to get more wear from each piece.",
        ],
      },
    ],
    faqs: [
      {
        q: "How do H&M baby sizes in cm work?",
        a: "H&M labels baby clothes with the baby's length as well as the age: 62 cm is about 2–4 months, 68 cm 4–6 months, 74 cm 6–9 months, 80 cm 9–12 months, 86 cm 12–18 months and 92 cm 18–24 months. Measuring your baby is the most accurate way to choose.",
      },
    ],
  },
  "kids-baby-girls-0-24m-trousers-and-shorts": {
    intro: "Leggings, shorts and trousers for baby girls from {brands}, from {from}.",
    sections: [
      {
        heading: "Baby girls' leggings, shorts and trousers (0–24 months)",
        paragraphs: [
          "Cotton leggings in multipacks, printed shorts, soft jersey trousers, dungarees, and two- and three-piece sets that pair a top with matching bottoms. Leggings with an elasticated waist slip on over a nappy easily and let crawlers move freely.",
          "Shorts sets are made for hot afternoons, while full-length leggings add a light layer for cooler evenings and air-conditioned rooms.",
        ],
      },
    ],
  },
  "kids-baby-boys-0-24m-trousers-and-shorts": {
    intro: "Shorts, trousers and sets for baby boys from {brands}, from {from}.",
    sections: [
      {
        heading: "Baby boys' shorts and trousers (0–24 months)",
        paragraphs: [
          "Bright and neutral shorts in three-packs, jersey trousers, dungarees, and matching top-and-shorts sets with safari, fruit and teddy bear prints. Pull-on waists are the practical choice at this age, with no buttons to fiddle with during changes.",
          "In the hottest months, cotton shorts with a vest or bodysuit are all a baby needs during the day. Go by your baby's age in months, and pick the next range up if he's long for his age.",
        ],
      },
    ],
  },

  // ---------- Beauty ----------
  "beauty-nails": {
    intro: "{count} nail polishes and nail sets from {brands}, from {from}.",
    sections: [
      {
        heading: "Original nail polish in Pakistan",
        paragraphs: [
          "Nail colour from Maybelline, Rimmel and Barry M under the brands' own shade names and numbers: long-wear formulas such as Maybelline Super Stay 7 Days, quick-dry polishes such as Rimmel 60 Seconds, and multi-shade packs that make a nice gift.",
          "For a longer-lasting manicure, paint two thin coats rather than one thick one, and let each coat dry before the next. Look up the shade number on the brand's website if you want to see more swatches before ordering.",
        ],
      },
    ],
  },
  "beauty-lashes": {
    intro: "Mascara and lash products from {brands}, from {from}.",
    sections: [
      {
        heading: "Mascara for fuller-looking lashes",
        paragraphs: [
          "Lash products in the brands' original shades, such as Maybelline's The Falsies mascaras, named for the false-lash look they're designed to give. The shade name on the product page, for example Very Black, tells you the exact colour before you order.",
          "Apply from the root and wiggle the brush upwards, then add a second coat while the first is still wet for more volume. Mascara is usually replaced about three months after opening.",
        ],
      },
    ],
  },
};
