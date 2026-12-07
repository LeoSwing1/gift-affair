export type Personalisation = "none" | "name" | "photo" | "message";

export type Product = {
  slug: string;
  name: string;
  category: string;
  price: number;
  compareAt?: number;
  description: string;
  details: string[];
  images: string[];
  badge?: string;
  occasions: string[];
  recipients: string[];
  tags: string[];
  vibes: string[];
  customizable: boolean;
  personalisation: Personalisation[];
  weight: string;
  stock: number;
  rating: number;
  reviewCount: number;
  dispatchDays: number;
};

/* Placeholder photography. Swap these for the client's own product shots —
   see `imageUrl` below; a full https:// URL in `images` is used as-is. */
const P = {
  hamper: "photo-1549465220-1a8b9238cd48",
  festive: "photo-1607344645866-009c320b63e0",
  flowers: "photo-1490750967868-88aa4486c946",
  bloom: "photo-1520763185298-1b434c919102",
  giftbox: "photo-1513883049090-d0b7439799bf",
  wedding: "photo-1519741497674-611481863552",
  birthday: "photo-1513201099705-a9746e1e201f",
  thanks: "photo-1513475382585-d06e58bcb0e0",
  candle: "photo-1548907040-4d42c9a4b3c6",
  treats: "photo-1549007994-cb92caebd54b"
};

export const CATEGORIES = [
  "Curated gift hamper",
  "Premium gifting box",
  "Flowers & keepsakes",
  "Chocolates & treats",
  "Candles & home",
  "Corporate gifting",
  "Wedding gifting"
] as const;

export const OCCASIONS = [
  "Birthday",
  "Anniversary",
  "Wedding",
  "Festivals",
  "Housewarming",
  "Thank You",
  "Congratulations",
  "Corporate"
] as const;

export const RECIPIENTS = [
  "For Her",
  "For Him",
  "For Wife",
  "For Husband",
  "For Mom",
  "For Dad",
  "For Family",
  "For Couples",
  "For Kids",
  "For Friends",
  "For Colleagues"
] as const;

/** A softer way to browse than occasion or price. */
export const VIBES = [
  "Cosy & calm",
  "Luxe",
  "Playful",
  "Traditional",
  "Sweet tooth",
  "Self-care",
  "Keepsake",
  "Everyday joy"
] as const;

export const PRICE_BANDS = [
  { id: "under-500", label: "Under ₹500", min: 0, max: 499 },
  { id: "under-1000", label: "₹500 – ₹1,000", min: 500, max: 999 },
  { id: "under-2000", label: "₹1,000 – ₹2,000", min: 1000, max: 1999 },
  { id: "above-2000", label: "Above ₹2,000", min: 2000, max: Infinity }
] as const;

export const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "low", label: "Price: low to high" },
  { id: "high", label: "Price: high to low" },
  { id: "rating", label: "Best rated" },
  { id: "new", label: "Newest first" }
] as const;

export const products: Product[] = [
  {
    slug: "celebration-edit",
    name: "The Celebration Edit",
    category: "Curated gift hamper",
    price: 2499,
    compareAt: 2999,
    description: "A joyful collection of little luxuries, thoughtfully brought together for the moments that deserve a little extra sparkle.",
    details: ["Artisan sweet treats", "Keepsake gift box", "Personalised gift note", "Premium ribbon finish"],
    images: [P.hamper, P.festive, P.giftbox],
    badge: "Bestseller",
    occasions: ["Birthday", "Festivals", "Thank You"],
    recipients: ["For Her", "For Him", "For Parents", "For Wife", "For Mom", "For Husband", "For Dad", "For Family"],
    tags: ["Ready to gift", "Most loved"],
    vibes: ["Traditional"],
    customizable: true,
    personalisation: ["name", "message"],
    weight: "1.2 kg",
    stock: 24,
    rating: 4.8,
    reviewCount: 112,
    dispatchDays: 2
  },
  {
    slug: "little-sunshine",
    name: "A Little Sunshine",
    category: "Flowers & keepsakes",
    price: 1799,
    description: "A bright, uplifting gift designed to turn an ordinary day into a beautiful memory.",
    details: ["Seasonal floral styling", "Keepsake presentation", "Gift message included"],
    images: [P.flowers, P.bloom],
    badge: "Just arrived",
    occasions: ["Birthday", "Thank You", "Congratulations"],
    recipients: ["For Her", "For Parents", "For Wife", "For Mom", "For Family", "For Dad"],
    tags: ["Same-day in Delhi NCR"],
    vibes: ["Everyday joy", "Cosy & calm"],
    customizable: true,
    personalisation: ["message"],
    weight: "800 g",
    stock: 18,
    rating: 4.6,
    reviewCount: 64,
    dispatchDays: 1
  },
  {
    slug: "golden-hour-box",
    name: "The Golden Hour Box",
    category: "Premium gifting box",
    price: 3250,
    description: "A statement-making gift with a warm, celebratory feel and beautiful details from the first glance to the final reveal.",
    details: ["Premium rigid gift box", "Curated gourmet selection", "Champagne-gold ribbon", "Handwritten note"],
    images: [P.giftbox, P.hamper],
    badge: "Limited edition",
    occasions: ["Wedding", "Festivals", "Corporate"],
    recipients: ["For Couples", "For Colleagues", "For Family", "For Friends"],
    tags: ["Luxury finish"],
    vibes: ["Luxe", "Keepsake"],
    customizable: true,
    personalisation: ["name", "message"],
    weight: "1.5 kg",
    stock: 9,
    rating: 4.9,
    reviewCount: 87,
    dispatchDays: 2
  },
  {
    slug: "sweet-nothing",
    name: "Sweet Nothing",
    category: "Chocolates & treats",
    price: 899,
    description: "A small, sweet way to say you were thinking of them — perfect when the gesture matters more than the occasion.",
    details: ["Hand-finished chocolates", "Slim keepsake box", "Note card included"],
    images: [P.treats, P.festive],
    occasions: ["Thank You", "Birthday"],
    recipients: ["For Her", "For Him", "For Colleagues", "For Wife", "For Mom", "For Husband", "For Dad", "For Friends"],
    tags: ["Under ₹1,000", "Easy add-on"],
    vibes: ["Sweet tooth", "Everyday joy"],
    customizable: false,
    personalisation: ["message"],
    weight: "350 g",
    stock: 60,
    rating: 4.5,
    reviewCount: 143,
    dispatchDays: 1
  },
  {
    slug: "the-welcome-suite",
    name: "The Welcome Suite",
    category: "Corporate gifting",
    price: 2150,
    description: "A warm first impression for new joiners, clients and partners — considered, branded and ready to send at scale.",
    details: ["Branded box option", "Desk-friendly essentials", "Welcome card", "Bulk pricing available"],
    images: [P.hamper, P.candle],
    badge: "Corporate favourite",
    occasions: ["Corporate", "Congratulations"],
    recipients: ["For Colleagues", "For Friends"],
    tags: ["Logo branding", "Bulk ready"],
    vibes: ["Everyday joy"],
    customizable: true,
    personalisation: ["name", "message"],
    weight: "1.1 kg",
    stock: 200,
    rating: 4.7,
    reviewCount: 39,
    dispatchDays: 4
  },
  {
    slug: "forever-and-always",
    name: "Forever & Always",
    category: "Wedding gifting",
    price: 3999,
    description: "An elegant keepsake-led gift for anniversaries, weddings and the people who make forever feel special.",
    details: ["Keepsake presentation box", "Curated celebration pieces", "Custom message card"],
    images: [P.wedding, P.birthday],
    badge: "Premium pick",
    occasions: ["Wedding", "Anniversary"],
    recipients: ["For Couples", "For Family"],
    tags: ["Luxury finish", "Keepsake"],
    vibes: ["Luxe", "Keepsake"],
    customizable: true,
    personalisation: ["name", "photo", "message"],
    weight: "1.8 kg",
    stock: 12,
    rating: 4.9,
    reviewCount: 56,
    dispatchDays: 3
  },
  {
    slug: "festive-glow-hamper",
    name: "The Festive Glow Hamper",
    category: "Curated gift hamper",
    price: 4499,
    compareAt: 4999,
    description: "Everything a festive morning should feel like — warm lights, sweet things and a box that looks like an occasion in itself.",
    details: ["Festive sweets selection", "Scented tealights", "Dry fruit assortment", "Brocade-finish box"],
    images: [P.festive, P.hamper, P.candle],
    badge: "Festive edit",
    occasions: ["Festivals", "Corporate"],
    recipients: ["For Parents", "For Colleagues", "For Family", "For Mom", "For Dad", "For Friends"],
    tags: ["Diwali ready", "Bulk ready"],
    vibes: ["Traditional", "Luxe"],
    customizable: true,
    personalisation: ["name", "message"],
    weight: "2.4 kg",
    stock: 40,
    rating: 4.8,
    reviewCount: 98,
    dispatchDays: 3
  },
  {
    slug: "quiet-evenings",
    name: "Quiet Evenings",
    category: "Candles & home",
    price: 1450,
    description: "A slow, soft gift for someone who deserves an evening with nothing on the calendar.",
    details: ["Soy wax candle", "Matchbox in keepsake sleeve", "Linen pouch"],
    images: [P.candle, P.giftbox],
    occasions: ["Housewarming", "Thank You", "Birthday"],
    recipients: ["For Her", "For Parents", "For Wife", "For Mom", "For Family", "For Dad"],
    tags: ["Calming", "Hand-poured"],
    vibes: ["Cosy & calm", "Self-care"],
    customizable: true,
    personalisation: ["name"],
    weight: "600 g",
    stock: 35,
    rating: 4.6,
    reviewCount: 71,
    dispatchDays: 2
  },
  {
    slug: "new-beginnings-box",
    name: "New Beginnings Box",
    category: "Premium gifting box",
    price: 2799,
    description: "For first homes, first jobs and every fresh start that deserves to be marked properly.",
    details: ["Home fragrance", "Ceramic keepsake", "Gourmet treats", "Congratulations card"],
    images: [P.giftbox, P.candle],
    occasions: ["Housewarming", "Congratulations"],
    recipients: ["For Couples", "For Her", "For Him", "For Wife", "For Mom", "For Husband", "For Dad", "For Family"],
    tags: ["Keepsake"],
    vibes: ["Keepsake"],
    customizable: true,
    personalisation: ["name", "message"],
    weight: "1.6 kg",
    stock: 22,
    rating: 4.7,
    reviewCount: 44,
    dispatchDays: 2
  },
  {
    slug: "the-thank-you-note",
    name: "The Thank You Note",
    category: "Chocolates & treats",
    price: 749,
    description: "A small box that says the thing people often forget to say out loud.",
    details: ["Assorted chocolate bites", "Letterpress thank-you card", "Slim gift sleeve"],
    images: [P.treats, P.thanks],
    occasions: ["Thank You", "Corporate"],
    recipients: ["For Colleagues", "For Her", "For Him", "For Wife", "For Mom", "For Husband", "For Dad", "For Friends"],
    tags: ["Under ₹1,000", "Bulk ready"],
    vibes: ["Sweet tooth", "Everyday joy"],
    customizable: false,
    personalisation: ["message"],
    weight: "280 g",
    stock: 90,
    rating: 4.4,
    reviewCount: 160,
    dispatchDays: 1
  },
  {
    slug: "bloom-and-brew",
    name: "Bloom & Brew",
    category: "Flowers & keepsakes",
    price: 2299,
    description: "Fresh stems and a proper cup of coffee — a morning gift for someone who starts the day slowly.",
    details: ["Seasonal stems", "Single-origin coffee", "Ceramic mug", "Care card"],
    images: [P.bloom, P.flowers],
    badge: "Bestseller",
    occasions: ["Birthday", "Thank You", "Anniversary"],
    recipients: ["For Her", "For Him", "For Couples", "For Wife", "For Mom", "For Husband", "For Dad", "For Family"],
    tags: ["Same-day in Delhi NCR", "Most loved"],
    vibes: ["Everyday joy", "Cosy & calm"],
    customizable: true,
    personalisation: ["message"],
    weight: "1.3 kg",
    stock: 16,
    rating: 4.8,
    reviewCount: 102,
    dispatchDays: 1
  },
  {
    slug: "little-ones-box",
    name: "The Little Ones Box",
    category: "Curated gift hamper",
    price: 1699,
    description: "Bright, playful and built to survive a birthday party — a gift kids actually open twice.",
    details: ["Activity set", "Soft keepsake toy", "Treat pouch", "Name sticker sheet"],
    images: [P.birthday, P.treats],
    occasions: ["Birthday", "Congratulations"],
    recipients: ["For Kids"],
    tags: ["Kid-safe", "Playful"],
    vibes: ["Traditional", "Playful"],
    customizable: true,
    personalisation: ["name"],
    weight: "900 g",
    stock: 28,
    rating: 4.5,
    reviewCount: 52,
    dispatchDays: 2
  },
  {
    slug: "the-milestone-set",
    name: "The Milestone Set",
    category: "Premium gifting box",
    price: 5499,
    description: "The one you send when the news is big — a generous, beautifully finished gift with real presence.",
    details: ["Premium rigid box", "Celebration selection", "Engraved keepsake", "Hand-tied ribbon"],
    images: [P.giftbox, P.wedding, P.hamper],
    badge: "Premium pick",
    occasions: ["Congratulations", "Wedding", "Corporate"],
    recipients: ["For Couples", "For Colleagues", "For Family", "For Friends"],
    tags: ["Luxury finish", "Engraving"],
    vibes: ["Luxe", "Keepsake"],
    customizable: true,
    personalisation: ["name", "message"],
    weight: "2.6 kg",
    stock: 7,
    rating: 4.9,
    reviewCount: 31,
    dispatchDays: 4
  },
  {
    slug: "mum-and-me",
    name: "Mum & Me",
    category: "Curated gift hamper",
    price: 2650,
    description: "Built around the things she never buys for herself, and one small thing that is just for the two of you.",
    details: ["Skincare duo", "Tea selection", "Keepsake photo frame", "Handwritten note"],
    images: [P.hamper, P.flowers],
    occasions: ["Birthday", "Thank You", "Festivals"],
    recipients: ["For Her", "For Parents", "For Wife", "For Mom", "For Family", "For Dad"],
    tags: ["Most loved", "Keepsake"],
    vibes: ["Traditional", "Keepsake"],
    customizable: true,
    personalisation: ["photo", "message"],
    weight: "1.4 kg",
    stock: 19,
    rating: 4.8,
    reviewCount: 76,
    dispatchDays: 2
  },
  {
    slug: "the-desk-edit",
    name: "The Desk Edit",
    category: "Corporate gifting",
    price: 1899,
    description: "Useful, understated and genuinely kept — a corporate gift that does not end up in a drawer.",
    details: ["Notebook", "Pen", "Desk organiser", "Branded sleeve option"],
    images: [P.candle, P.hamper],
    occasions: ["Corporate", "Congratulations"],
    recipients: ["For Colleagues", "For Him", "For Husband", "For Dad", "For Friends"],
    tags: ["Logo branding", "Bulk ready"],
    vibes: ["Everyday joy"],
    customizable: true,
    personalisation: ["name"],
    weight: "950 g",
    stock: 150,
    rating: 4.6,
    reviewCount: 28,
    dispatchDays: 4
  },
  {
    slug: "sweet-sixteen-stack",
    name: "The Sweet Stack",
    category: "Chocolates & treats",
    price: 1299,
    description: "Three tiers of very good chocolate, stacked and ribboned like the small celebration it is.",
    details: ["Three chocolate tiers", "Stacked keepsake boxes", "Hand-tied ribbon"],
    images: [P.treats, P.birthday],
    badge: "Just arrived",
    occasions: ["Birthday", "Thank You"],
    recipients: ["For Her", "For Him", "For Kids", "For Wife", "For Mom", "For Husband", "For Dad"],
    tags: ["Playful"],
    vibes: ["Sweet tooth", "Everyday joy", "Playful"],
    customizable: false,
    personalisation: ["message"],
    weight: "700 g",
    stock: 44,
    rating: 4.5,
    reviewCount: 88,
    dispatchDays: 1
  },
  {
    slug: "the-anniversary-ritual",
    name: "The Anniversary Ritual",
    category: "Wedding gifting",
    price: 4750,
    compareAt: 5250,
    description: "An evening in a box — candlelight, something sweet and a keepsake they will still have next year.",
    details: ["Pair of candles", "Dessert selection", "Engraved keepsake", "Private message card"],
    images: [P.wedding, P.candle],
    occasions: ["Anniversary", "Wedding"],
    recipients: ["For Couples", "For Family"],
    tags: ["Luxury finish", "Engraving", "Keepsake"],
    vibes: ["Luxe", "Keepsake"],
    customizable: true,
    personalisation: ["name", "photo", "message"],
    weight: "2.1 kg",
    stock: 11,
    rating: 4.9,
    reviewCount: 47,
    dispatchDays: 3
  },
  {
    slug: "home-warming-set",
    name: "The Home Warming Set",
    category: "Candles & home",
    price: 2199,
    description: "For the house that has just become a home — warm, useful and easy to love.",
    details: ["Two scented candles", "Brass holder", "Linen coasters", "Housewarming card"],
    images: [P.candle, P.giftbox],
    occasions: ["Housewarming", "Congratulations", "Festivals"],
    recipients: ["For Couples", "For Parents", "For Family", "For Mom", "For Dad"],
    tags: ["Hand-poured", "Keepsake"],
    vibes: ["Cosy & calm", "Self-care", "Keepsake"],
    customizable: true,
    personalisation: ["name", "message"],
    weight: "1.7 kg",
    stock: 26,
    rating: 4.7,
    reviewCount: 59,
    dispatchDays: 2
  },
  {
    slug: "just-because",
    name: "Just Because",
    category: "Flowers & keepsakes",
    price: 999,
    description: "No occasion, no reason — which is usually when a gift lands hardest.",
    details: ["Posy of seasonal stems", "Kraft wrap with ribbon", "Short note card"],
    images: [P.flowers, P.thanks],
    occasions: ["Thank You", "Birthday"],
    recipients: ["For Her", "For Parents", "For Colleagues", "For Wife", "For Mom", "For Family", "For Dad", "For Friends"],
    tags: ["Under ₹1,000", "Same-day in Delhi NCR"],
    vibes: ["Everyday joy", "Cosy & calm"],
    customizable: false,
    personalisation: ["message"],
    weight: "500 g",
    stock: 52,
    rating: 4.4,
    reviewCount: 121,
    dispatchDays: 1
  },
  {
    slug: "the-grand-festive-trunk",
    name: "The Grand Festive Trunk",
    category: "Curated gift hamper",
    price: 7999,
    description: "The big one. A trunk-style hamper for the people you want to properly impress this festive season.",
    details: ["Premium trunk box", "Dry fruits & sweets", "Candles & home scent", "Gourmet selection", "Custom brass nameplate"],
    images: [P.festive, P.giftbox, P.hamper],
    badge: "Festive edit",
    occasions: ["Festivals", "Corporate", "Wedding"],
    recipients: ["For Parents", "For Colleagues", "For Couples", "For Family", "For Mom", "For Dad", "For Friends"],
    tags: ["Diwali ready", "Luxury finish", "Engraving"],
    vibes: ["Traditional", "Luxe"],
    customizable: true,
    personalisation: ["name", "message"],
    weight: "4.2 kg",
    stock: 6,
    rating: 5,
    reviewCount: 23,
    dispatchDays: 5
  },
  {
    slug: "team-treats-tray",
    name: "The Team Treats Tray",
    category: "Corporate gifting",
    price: 3499,
    description: "One box for the whole desk — easy to send, easy to share, hard to forget.",
    details: ["Shareable treat selection", "Branded band option", "Team card", "Volume pricing"],
    images: [P.treats, P.hamper],
    occasions: ["Corporate", "Festivals"],
    recipients: ["For Colleagues", "For Friends"],
    tags: ["Logo branding", "Bulk ready"],
    vibes: ["Luxe", "Everyday joy"],
    customizable: true,
    personalisation: ["name"],
    weight: "2.2 kg",
    stock: 120,
    rating: 4.6,
    reviewCount: 34,
    dispatchDays: 4
  },
  {
    slug: "first-birthday-keepsake",
    name: "First Birthday Keepsake",
    category: "Wedding gifting",
    price: 3150,
    description: "A gift for the parents as much as the baby — something to keep long after the cake is gone.",
    details: ["Keepsake memory box", "Soft milestone blanket", "Photo frame", "Name embroidery"],
    images: [P.birthday, P.wedding],
    occasions: ["Birthday", "Congratulations"],
    recipients: ["For Kids", "For Parents", "For Family", "For Mom", "For Dad"],
    tags: ["Keepsake", "Embroidery"],
    vibes: ["Keepsake"],
    customizable: true,
    personalisation: ["name", "photo"],
    weight: "1.5 kg",
    stock: 14,
    rating: 4.8,
    reviewCount: 41,
    dispatchDays: 4
  },
  {
    slug: "the-pocket-pick-me-up",
    name: "The Pocket Pick-Me-Up",
    category: "Chocolates & treats",
    price: 549,
    description: "Small enough to slip into a bag, good enough to make someone's afternoon.",
    details: ["Chocolate bar duo", "Mini note card", "Slim sleeve"],
    images: [P.treats, P.thanks],
    occasions: ["Thank You", "Birthday", "Corporate"],
    recipients: ["For Colleagues", "For Kids", "For Him", "For Husband", "For Dad", "For Friends"],
    tags: ["Under ₹1,000", "Easy add-on", "Bulk ready"],
    vibes: ["Sweet tooth", "Everyday joy"],
    customizable: false,
    personalisation: ["message"],
    weight: "180 g",
    stock: 0,
    rating: 4.3,
    reviewCount: 94,
    dispatchDays: 1
  },
  {
    slug: "name-stamp",
    name: "Personalised Name Stamp",
    category: "Premium gifting box",
    price: 349,
    compareAt: 449,
    description: "A timeless way to mark your belongings — a hand-engraved stamp that feels personal every time you use it.",
    details: ["Custom name or initials stamp", "Wooden handle", "Elegant gift box"],
    images: [P.wedding, P.bloom],
    badge: "Just arrived",
    occasions: ["Housewarming", "Festivals", "Corporate", "Wedding"],
    recipients: ["For Her", "For Him", "For Mom", "For Dad", "For Family", "For Kids", "For Friends", "For Colleagues"],
    tags: ["Under ₹1,000", "Engraving", "Keepsake"],
    vibes: ["Traditional", "Sweet tooth"],
    customizable: true,
    personalisation: ["name"],
    weight: "200 g",
    stock: 45,
    rating: 4.6,
    reviewCount: 38,
    dispatchDays: 2
  },
  {
    slug: "dried-sachet",
    name: "Pocket Flower Sachet",
    category: "Flowers & keepsakes",
    price: 249,
    description: "A tiny bouquet that stays fresh all day — flowers dried between vintage papers in a pink ribbon pouch.",
    details: ["4 pressed flowers", "Vintage lavender sachet", "Ribbon handle"],
    images: [P.flowers, P.thanks],
    occasions: ["Thank You", "Birthday", "Congratulations", "Housewarming"],
    recipients: ["For Her", "For Him", "For Mom", "For Dad", "For Family", "For Friends", "For Colleagues"],
    tags: ["Under ₹1,000", "Keepsake"],
    vibes: ["Sweet tooth", "Everyday joy", "Cosy & calm"],
    customizable: true,
    personalisation: ["name", "message"],
    weight: "100 g",
    stock: 60,
    rating: 4.5,
    reviewCount: 52,
    dispatchDays: 1
  },
  {
    slug: "pixel-succulent",
    name: "Tiny Terrarium Pot",
    category: "Flowers & keepsakes",
    price: 449,
    description: "A low-maintenance green friend that fits on any desk shelf — packaged in a minimalist ceramic planter.",
    details: ["Mini succulent", "Ceramic planter", "Eucalyptus leaf spray", "Care card"],
    images: [P.bloom, P.flowers],
    badge: "Last one",
    occasions: ["Birthday", "Congratulations", "Corporate", "Housewarming"],
    recipients: ["For Her", "For Him", "For Mom", "For Dad", "For Family", "For Friends", "For Colleagues"],
    tags: ["Under ₹1,000", "Keepsake", "Self-care"],
    vibes: ["Keepsake", "Luxe"],
    customizable: true,
    personalisation: ["name"],
    weight: "500 g",
    stock: 7,
    rating: 4.7,
    reviewCount: 21,
    dispatchDays: 3
  },
  {
    slug: "the-forever-frame",
    name: "The Forever Frame",
    category: "Premium gifting box",
    price: 4250,
    description: "One photograph, properly framed, presented the way a real memory deserves.",
    details: ["Solid wood frame", "Photo printing included", "Presentation box", "Engraved plate"],
    images: [P.wedding, P.giftbox],
    occasions: ["Anniversary", "Wedding", "Housewarming"],
    recipients: ["For Couples", "For Parents", "For Family", "For Mom", "For Dad"],
    tags: ["Keepsake", "Engraving"],
    vibes: ["Luxe", "Keepsake"],
    customizable: true,
    personalisation: ["photo", "name", "message"],
    weight: "1.9 kg",
    stock: 13,
    rating: 4.9,
    reviewCount: 38,
    dispatchDays: 5
  }
];

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export const imageUrl = (id: string, width = 900) =>
  id?.startsWith("http") ? id : `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const priceBandOf = (price: number) =>
  PRICE_BANDS.find(band => price >= band.min && price <= band.max)?.id ?? "above-2000";

export const bySlug = (slug: string) => products.find(p => p.slug === slug);

/** Products sharing the most occasions/recipients with the given one. */
export function relatedTo(product: Product, pool: Product[] = products, limit = 4) {
  return pool
    .filter(p => p.slug !== product.slug)
    .map(p => ({
      p,
      score:
        p.occasions.filter(o => product.occasions.includes(o)).length * 2 +
        p.recipients.filter(r => product.recipients.includes(r)).length +
        (p.category === product.category ? 2 : 0)
    }))
    .sort((a, b) => b.score - a.score || b.p.rating - a.p.rating)
    .slice(0, limit)
    .map(x => x.p);
}
