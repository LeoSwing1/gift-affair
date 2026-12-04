/**
 * Single source of truth for brand facts, commerce rules and copy.
 * Everything the client is likely to change lives here, not in the pages.
 */

export const BRAND = {
  name: "Gift Affairs",
  tagline: "BEAUTIFUL AFFAIRS OF GIFTS AND FEELINGS",
  /** Change once the final domain is confirmed. */
  domain: process.env.NEXT_PUBLIC_SITE_URL || "https://thegiftaffair.in",
  email: "hello@thegiftaffair.in",
  ordersEmail: "orders@thegiftaffair.in",
  phone: "+91 82795 74755",
  phoneRaw: "918279574755",
  whatsapp: "918279574755",
  instagram: "https://www.instagram.com/",
  pinterest: "https://www.pinterest.com/",
  city: "Meerut, Uttar Pradesh",
  hours: "Mon – Sat, 10:00 AM – 7:00 PM"
};

export const waLink = (message: string) =>
  `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(message)}`;

export const NAV = [
  { label: "SHOP ALL", href: "/shop" },
  { label: "BY OCCASION", href: "/occasions" },
  { label: "CORPORATE", href: "/corporate" },
  { label: "ABOUT", href: "/about" }
];

/* ───────────────── commerce rules ───────────────── */

export const FREE_SHIPPING_ABOVE = 1500;
export const FLAT_SHIPPING = 99;
export const EXPRESS_SHIPPING = 249;
export const GST_RATE = 0.18;

export const GIFT_WRAPS = [
  { id: "none", label: "No wrap", note: "Shipped in our standard gift box", price: 0, swatch: "#ece2f4" },
  { id: "classic", label: "Signature lilac", note: "Kraft wrap, hand-tied satin ribbon", price: 99, swatch: "linear-gradient(135deg,#f3e4fb,#a95fd0)" },
  { id: "festive", label: "Festive gold", note: "Brocade wrap with a gold-threaded knot", price: 149, swatch: "linear-gradient(135deg,#f3e7d2,#c9a15b)" },
  { id: "premium", label: "Premium velvet", note: "Velvet sleeve, wax seal and satin bow", price: 249, swatch: "linear-gradient(135deg,#5a1769,#a95fd0)" }
] as const;

export const DELIVERY_OPTIONS = [
  { id: "standard", label: "Standard delivery", note: "4 – 6 working days", price: 0, freeAbove: FREE_SHIPPING_ABOVE, flat: FLAT_SHIPPING },
  { id: "express", label: "Express delivery", note: "2 – 3 working days, metro cities", price: EXPRESS_SHIPPING, freeAbove: Infinity, flat: EXPRESS_SHIPPING },
  { id: "scheduled", label: "Pick a delivery date", note: "Choose the day it arrives", price: 149, freeAbove: Infinity, flat: 149 }
] as const;

export const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", note: "GPay, PhonePe, Paytm and more" },
  { id: "card", label: "Card", note: "Credit or debit" },
  { id: "netbanking", label: "Netbanking", note: "All major banks" }
] as const;

export type Coupon = {
  code: string; label: string; type: "flat" | "percent" | "shipping";
  value: number; minCart: number;
};

export const COUPONS: Coupon[] = [
  { code: "FIRST10", label: "10% off your first gift", type: "percent", value: 10, minCart: 0 },
  { code: "JOY300", label: "₹300 off over ₹2,000", type: "flat", value: 300, minCart: 2000 },
  { code: "FREESHIP", label: "Free delivery, any order", type: "shipping", value: 0, minCart: 0 },
  { code: "FESTIVE15", label: "15% off over ₹3,500", type: "percent", value: 15, minCart: 3500 }
];

/** Demo serviceability. Replace with the courier API once Shiprocket is live. */
export const SERVICEABLE_PREFIXES = ["11", "12", "20", "21", "22", "25", "30", "38", "40", "56", "60", "70", "80"];

export function checkPincode(pincode: string) {
  const clean = pincode.replace(/\D/g, "");
  if (clean.length !== 6) return { ok: false, reason: "Enter a 6-digit pincode" as const };
  const serviceable = SERVICEABLE_PREFIXES.some(p => clean.startsWith(p));
  const metro = ["11", "40", "56", "60", "70", "50"].some(p => clean.startsWith(p));
  return {
    ok: serviceable,
    metro,
    days: metro ? "2 – 3 days" : "4 – 6 days",
    reason: serviceable ? null : ("We don't deliver here yet — message us and we'll try" as const)
  };
}

export function shippingFor(subtotal: number, option: string) {
  const chosen = DELIVERY_OPTIONS.find(o => o.id === option) ?? DELIVERY_OPTIONS[0];
  if (subtotal >= chosen.freeAbove) return 0;
  return chosen.flat;
}

export function applyCoupon(code: string, subtotal: number, list: Coupon[] = COUPONS) {
  const coupon = list.find(c => c.code === code.trim().toUpperCase());
  if (!coupon) return { ok: false as const, message: "That code isn't valid." };
  if (subtotal < coupon.minCart)
    return { ok: false as const, message: `Add ₹${(coupon.minCart - subtotal).toLocaleString("en-IN")} more to use ${coupon.code}.` };
  const discount =
    coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) :
    coupon.type === "flat" ? coupon.value : 0;
  return { ok: true as const, coupon, discount, freeShipping: coupon.type === "shipping" };
}

/* ───────────────── content ───────────────── */

export const OCCASION_PAGES = [
  { slug: "birthday", title: "Birthday", sub: "Make their day", image: "photo-1513201099705-a9746e1e201f", blurb: "Gifts that land the morning of, not the week after." },
  { slug: "anniversary", title: "Anniversary", sub: "For the years together", image: "photo-1519741497674-611481863552", blurb: "Keepsakes and quiet rituals for the people who kept choosing each other." },
  { slug: "wedding", title: "Wedding", sub: "For the forever", image: "photo-1519741497674-611481863552", blurb: "Generous, beautifully finished gifts for the big day and everything around it." },
  { slug: "festivals", title: "Festivals", sub: "Celebrate together", image: "photo-1607344645866-009c320b63e0", blurb: "Diwali, Rakhi and every season that calls for a proper hamper." },
  { slug: "housewarming", title: "Housewarming", sub: "For the new address", image: "photo-1548907040-4d42c9a4b3c6", blurb: "Warm, useful things for a house that has just become a home." },
  { slug: "thank-you", title: "Thank You", sub: "A little gratitude", image: "photo-1513475382585-d06e58bcb0e0", blurb: "The gift you send when you want to say it properly." },
  { slug: "congratulations", title: "Congratulations", sub: "For the big news", image: "photo-1549465220-1a8b9238cd48", blurb: "New job, new baby, new chapter — mark it." },
  { slug: "corporate", title: "Corporate", sub: "For teams & clients", image: "photo-1549007994-cb92caebd54b", blurb: "Branded, bulk-ready gifting that doesn't end up in a drawer." }
];

export const FAQS = [
  { q: "How long does delivery take?", a: "Standard delivery is 4–6 working days across India. Express is 2–3 working days in metro cities. Personalised gifts need 1–2 extra days for production — the dispatch time is shown on each product page." },
  { q: "Will the recipient see the price?", a: "No. Every order ships with a price-free packing slip. The GST invoice goes to the buyer by email only, so the person receiving the gift never sees what it cost." },
  { q: "Can I send a gift directly to someone else?", a: "Yes. At checkout you can enter a delivery address that is different from your billing address, add a gift message, and we'll handle the rest." },
  { q: "Can I choose the delivery date?", a: "Yes, on most pincodes. Pick 'Choose a delivery date' at checkout. For festival dates, order before the cut-off shown on the site — courier networks get congested and we'd rather be honest than optimistic." },
  { q: "Do you do corporate and bulk orders?", a: "That's a large part of what we do. Minimum order is 25 pieces, with logo branding on the box or card, GST invoicing and delivery to multiple addresses. Use the corporate enquiry form and we'll send a quote within 24 hours." },
  { q: "Can I personalise a gift?", a: "Most gifts take a name, a handwritten-style message card, or a photo. The options available are listed on each product page." },
  { q: "What's your return policy?", a: "Damaged or wrong items are replaced in full — send us a photo within 48 hours. Personalised items and perishables can't be returned, which we say plainly on the product page before you buy." },
  { q: "How do I track my order?", a: "You'll get an email with a courier tracking link as soon as the parcel is picked up. You can also check the status on our track order page using your order number." }
];

export const TRUST = [
  { title: "Price never shown", note: "Price-free packing slip in every parcel" },
  { title: "Hand-finished", note: "Wrapped and tied by our own team" },
  { title: "Pan-India delivery", note: "Tracked courier on every order" },
  { title: "Real people", note: `WhatsApp us on ${BRAND.phone}` }
];

/* ───────────────── proof numbers ─────────────────
   PLACEHOLDER FIGURES — confirm each one with the client's real data
   before launch and delete this comment. Unverifiable claims on a
   storefront are misleading advertising, and Google and Meta both
   reject ads that carry them.
   Pull the real numbers from: order count in the admin panel, the
   Google Business Profile rating, and your own delivery records. */
export const STATS = [
  { value: 5000, suffix: "+", label: "Gifts shipped", note: "Across India since 2023" },
  { value: 4.9, decimals: 1, label: "Average rating", note: "From verified buyers" },
  { value: 1200, suffix: "+", label: "Happy senders", note: "Many of them repeat" },
  { value: 48, suffix: " hr", label: "Replacement promise", note: "If it arrives damaged" }
] as const;

/** Shown above the reviews wall. Same caveat as STATS. */
export const REVIEW_SUMMARY = {
  headline: "Rated for the surprise, not just the parcel",
  sub: "What people say after the box is opened"
};

/* ───────────────── search taxonomy ─────────────────
   Drives the mega search panel. Each entry is a label plus the shop
   filter it opens, so nothing here can drift from /shop. */

export const SEARCH_RECIPIENTS = [
  { label: "For Him", href: "/shop?for=For+Him" },
  { label: "For Her", href: "/shop?for=For+Her" },
  { label: "For Wife", href: "/shop?for=For+Wife" },
  { label: "For Husband", href: "/shop?for=For+Husband" },
  { label: "For Mom", href: "/shop?for=For+Mom" },
  { label: "For Dad", href: "/shop?for=For+Dad" },
  { label: "For Family", href: "/shop?for=For+Family" },
  { label: "For Kids", href: "/shop?for=For+Kids" },
  { label: "For Friends", href: "/shop?for=For+Friends" },
  { label: "For Colleagues", href: "/shop?for=For+Colleagues" }
];

export const SEARCH_OCCASIONS = [
  { label: "Festive", href: "/shop?occasion=Festivals" },
  { label: "Birthdays", href: "/shop?occasion=Birthday" },
  { label: "Anniversary", href: "/shop?occasion=Anniversary" },
  { label: "Housewarming", href: "/shop?occasion=Housewarming" },
  { label: "Return gifts", href: "/shop?occasion=Thank+You" },
  { label: "Desi gifts", href: "/shop?q=traditional" },
  { label: "Wedding", href: "/shop?occasion=Wedding" },
  { label: "Corporate", href: "/shop?occasion=Corporate" }
];

export const SEARCH_PRICES = [
  { label: "Under ₹500", href: "/shop?price=under-500&sort=low" },
  { label: "Under ₹1,000", href: "/shop?price=under-500,under-1000&sort=low" },
  { label: "Under ₹2,000", href: "/shop?price=under-500,under-1000,under-2000&sort=low" },
  { label: "Above ₹2,000", href: "/shop?price=above-2000" }
];

export const SEARCH_VIBES = [
  { label: "Cosy & calm", href: "/shop?vibe=Cosy+%26+calm" },
  { label: "Luxe", href: "/shop?vibe=Luxe" },
  { label: "Playful", href: "/shop?vibe=Playful" },
  { label: "Traditional", href: "/shop?vibe=Traditional" },
  { label: "Sweet tooth", href: "/shop?vibe=Sweet+tooth" },
  { label: "Self-care", href: "/shop?vibe=Self-care" },
  { label: "Keepsake", href: "/shop?vibe=Keepsake" },
  { label: "Everyday joy", href: "/shop?vibe=Everyday+joy" }
];

/** Shown in the rotating bar until an admin sets their own. */
export const DEFAULT_NOTICES = [
  { id: "d1", text: "Free delivery on orders over ₹1,500", href: "/shop" },
  { id: "d2", text: "Complimentary gift note with every order", href: null },
  { id: "d3", text: "Corporate gifting from 25 pieces — quote in 24 hours", href: "/corporate" },
  { id: "d4", text: "The price never appears in the parcel", href: "/policies/shipping" }
];
