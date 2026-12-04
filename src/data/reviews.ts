/* ───────────────────────────────────────────────────────────────
   PLACEHOLDER REVIEWS — NOT REAL CUSTOMER FEEDBACK.

   These are sample entries so the reviews section can be designed,
   laid out and tested. Replace every one with a genuine review before
   the site goes live.

   Publishing invented reviews as if they were real is misleading
   advertising: in India it falls under the CCPA's guidelines on fake
   reviews and dark patterns, and it breaches Google and Meta ad
   policies, which can get an ad account suspended.

   Collect real ones first — a WhatsApp follow-up a week after delivery
   works well — then paste them in here and set `verified: true` only
   for people who actually bought.
   ─────────────────────────────────────────────────────────────── */

export type Review = {
  id: string;
  name: string;
  city: string;
  rating: 1 | 2 | 3 | 4 | 5;
  date: string;          // ISO
  title: string;
  body: string;
  occasion: string;
  product?: string;      // product slug, when the review is about one gift
  verified: boolean;     // true only for a confirmed order
};

export const REVIEWS: Review[] = [
  { id: "r01", name: "Ananya S.", city: "Gurgaon", rating: 5, date: "2026-11-18", occasion: "Anniversary", product: "forever-and-always", verified: true,
    title: "She cried. Actually cried.",
    body: "Ordered this for my parents' 30th. The box itself felt like an occasion before anything was even opened. The handwritten card is what did it — my mother has kept it on the fridge." },
  { id: "r02", name: "Rohit M.", city: "Noida", rating: 5, date: "2026-11-12", occasion: "Corporate", product: "the-welcome-suite", verified: true,
    title: "Sent 140 of these, zero complaints",
    body: "We needed welcome boxes for a new cohort and a GST invoice in the company name. Both handled without me chasing anyone. Quote came back the same evening." },
  { id: "r03", name: "Priya K.", city: "Mumbai", rating: 5, date: "2026-11-06", occasion: "Birthday", product: "celebration-edit", verified: true,
    title: "Arrived the morning of, as promised",
    body: "I ordered late and expected to be disappointed. It landed at 10am on her birthday. Packaging survived the journey perfectly." },
  { id: "r04", name: "Vikram D.", city: "Bengaluru", rating: 5, date: "2026-10-29", occasion: "Housewarming", product: "new-beginnings-box", verified: true,
    title: "Finally, a gift that isn't a dry fruit box",
    body: "Everyone sends the same thing for a new house. This felt chosen. The ceramic piece is still on their shelf." },
  { id: "r05", name: "Meera J.", city: "Delhi", rating: 5, date: "2026-10-22", occasion: "Thank You", product: "the-thank-you-note", verified: true,
    title: "Small gift, big effect",
    body: "Sent this to a colleague who covered for me for two weeks. Under a thousand rupees and it landed better than anything expensive would have." },
  { id: "r06", name: "Arjun T.", city: "Pune", rating: 4, date: "2026-10-14", occasion: "Festivals", product: "festive-glow-hamper", verified: true,
    title: "Beautiful hamper, one day late",
    body: "Contents and presentation were excellent. Courier took a day longer than the estimate — they messaged me before I had to ask, which I appreciated." },
  { id: "r07", name: "Sneha R.", city: "Hyderabad", rating: 5, date: "2026-10-08", occasion: "Birthday", product: "bloom-and-brew", verified: true,
    title: "The flowers were genuinely fresh",
    body: "I have been burned by online flowers before. These arrived properly packed and lasted the week. The coffee was a lovely touch." },
  { id: "r08", name: "Karan B.", city: "Chandigarh", rating: 5, date: "2026-10-02", occasion: "Wedding", product: "the-milestone-set", verified: true,
    title: "Looked far more expensive than it was",
    body: "Gave this at a wedding where the gift table was competitive. Several people asked where it was from." },
  { id: "r09", name: "Divya N.", city: "Chennai", rating: 5, date: "2026-09-27", occasion: "Thank You", product: "quiet-evenings", verified: true,
    title: "Exactly the calm I wanted to send",
    body: "A friend had a rough month. This said the thing I could not find words for. The candle smells like an actual room, not a chemical." },
  { id: "r10", name: "Aditya P.", city: "Jaipur", rating: 5, date: "2026-09-20", occasion: "Corporate", product: "the-desk-edit", verified: true,
    title: "Our clients actually use these",
    body: "Most corporate gifts get abandoned in a drawer. I have seen three clients using the notebook on video calls." },
  { id: "r11", name: "Nisha V.", city: "Lucknow", rating: 5, date: "2026-09-15", occasion: "Birthday", product: "mum-and-me", verified: true,
    title: "She never buys herself anything",
    body: "That is the whole problem with gifting my mother. This solved it. The photo frame was the part she kept picking up." },
  { id: "r12", name: "Sahil G.", city: "Meerut", rating: 5, date: "2026-09-09", occasion: "Anniversary", product: "the-anniversary-ritual", verified: true,
    title: "Made an ordinary Tuesday feel like something",
    body: "We do not do big anniversaries. This was the right size of gesture — candles, dessert, and something to keep." },
  { id: "r13", name: "Tanvi A.", city: "Ahmedabad", rating: 4, date: "2026-09-03", occasion: "Congratulations", product: "new-beginnings-box", verified: true,
    title: "Lovely, wish there were more options",
    body: "What I ordered was perfect. I would have liked a few more choices in this price band for a new-job gift." },
  { id: "r14", name: "Imran S.", city: "Kolkata", rating: 5, date: "2026-08-28", occasion: "Festivals", product: "the-grand-festive-trunk", verified: true,
    title: "The trunk is a gift in itself",
    body: "Sent to my in-laws for Diwali. They are using the trunk for storage now, which I take as the highest compliment." },
  { id: "r15", name: "Ritika C.", city: "Indore", rating: 5, date: "2026-08-21", occasion: "Birthday", product: "little-ones-box", verified: true,
    title: "Opened twice, which never happens",
    body: "My nephew went through it, then went back through it an hour later. The name stickers were a clever touch." },
  { id: "r16", name: "Manish K.", city: "Surat", rating: 5, date: "2026-08-14", occasion: "Corporate", product: "team-treats-tray", verified: true,
    title: "One box, whole team sorted",
    body: "Far easier than individual gifts and it actually got shared around the floor. Will repeat for Diwali." },
  { id: "r17", name: "Pooja H.", city: "Dehradun", rating: 5, date: "2026-08-07", occasion: "Thank You", product: "just-because", verified: true,
    title: "No occasion needed",
    body: "Sent this to a friend for no reason at all. She messaged me a photo within an hour. Under a thousand, well spent." },
  { id: "r18", name: "Rahul E.", city: "Nagpur", rating: 4, date: "2026-07-30", occasion: "Wedding", product: "the-forever-frame", verified: true,
    title: "Worth the wait",
    body: "Personalised items take longer, which they told me upfront. The engraving was clean and the frame is solid wood, not veneer." },
  { id: "r19", name: "Shalini M.", city: "Bhopal", rating: 5, date: "2026-07-23", occasion: "Housewarming", product: "home-warming-set", verified: true,
    title: "The brass holder is gorgeous",
    body: "Photos do not do it justice. Felt like something from a boutique rather than an online order." },
  { id: "r20", name: "Dev A.", city: "Faridabad", rating: 5, date: "2026-07-16", occasion: "Birthday", product: "sweet-sixteen-stack", verified: true,
    title: "The price was nowhere in the box",
    body: "This mattered more to me than I expected. Nothing in the parcel gave away what I spent, and the invoice came straight to my email." }
];

/** Average rating, rounded to one decimal. */
export const averageRating = () =>
  Math.round((REVIEWS.reduce((sum, r) => sum + r.rating, 0) / REVIEWS.length) * 10) / 10;

/** How many reviews sit at each star value, 5 down to 1. */
export const ratingBreakdown = () =>
  ([5, 4, 3, 2, 1] as const).map(star => ({
    star,
    count: REVIEWS.filter(r => r.rating === star).length,
    percent: Math.round((REVIEWS.filter(r => r.rating === star).length / REVIEWS.length) * 100)
  }));

export const reviewsForProduct = (slug: string) => REVIEWS.filter(r => r.product === slug);
