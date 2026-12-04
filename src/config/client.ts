/* ════════════════════════════════════════════════════════════════
   THE ONLY FILE THAT NEEDS CLIENT INPUT.

   Everything the business owns — names, numbers, legal details — lives
   here. Fill it once, and the storefront, policies, emails, invoices and
   structured data all follow. Anything still marked TODO is listed as
   outstanding on /admin/setup.

   API keys do NOT go here. They go in .env — see .env.example.
   ════════════════════════════════════════════════════════════════ */

export type Pending<T> = { value: T; pending: boolean };

/** Mark a value you have confirmed with the client. */
const set = <T,>(value: T): Pending<T> => ({ value, pending: false });
/** Mark a placeholder that still needs the real thing. */
const todo = <T,>(placeholder: T): Pending<T> => ({ value: placeholder, pending: true });

export const CLIENT = {
  /* ── identity ─────────────────────────────────────────────── */
  brandName: set("Gift Affairs"),
  tagline: set("Beautiful Affairs of Gifts and Feelings"),

  /** The domain you actually own. Also set NEXT_PUBLIC_SITE_URL to match. */
  domain: todo("https://thegiftaffair.in"),

  /* ── legal: required before Razorpay will activate ────────── */
  legalEntityName: todo("[Registered legal entity name]"),
  registeredAddress: todo("[Registered address, with PIN]"),
  gstin: todo("[GSTIN]"),
  /** City whose courts have jurisdiction, for the terms page. */
  jurisdictionCity: todo("[City]"),
  /** Shown in the footer and on invoices. */
  businessType: todo("[Proprietorship / Partnership / Pvt Ltd]"),

  /* ── contact ──────────────────────────────────────────────── */
  publicPhone: set("+91 82795 74755"),
  publicPhoneRaw: set("918279574755"),
  /** Use a SPARE number: the WhatsApp API number stops working in the app. */
  whatsappNumber: todo("918279574755"),
  supportEmail: set("hello@thegiftaffair.in"),
  ordersEmail: set("orders@thegiftaffair.in"),
  city: set("Meerut, Uttar Pradesh"),
  hours: set("Mon – Sat, 10:00 AM – 7:00 PM"),

  /* ── social ───────────────────────────────────────────────── */
  instagram: todo("https://www.instagram.com/"),
  pinterest: todo("https://www.pinterest.com/"),
  googleBusinessUrl: todo(""),

  /* ── commerce rules ───────────────────────────────────────── */
  freeShippingAbove: set(1500),
  flatShipping: set(99),
  expressShipping: set(249),
  minCorporateQuantity: set(25),
  corporateAdvancePercent: set(50),
  /** Your warehouse pincode — Shiprocket rates are calculated from it. */
  pickupPincode: todo("250001"),

  /* ── proof: must be real numbers, not estimates ───────────── */
  giftsShipped: todo(5000),
  averageRating: todo(4.9),
  happyCustomers: todo(1200),
  /** Reviews live in src/data/reviews.ts and are all placeholders today. */
  reviewsAreReal: todo(false)
} as const;

/** Everything still waiting on the client, for the setup page. */
export function outstanding() {
  return Object.entries(CLIENT)
    .filter(([, field]) => (field as Pending<unknown>).pending)
    .map(([key, field]) => ({ key, placeholder: (field as Pending<unknown>).value }));
}

/** Read a value without caring whether it is confirmed yet. */
export const value = <T,>(field: Pending<T>): T => field.value;
