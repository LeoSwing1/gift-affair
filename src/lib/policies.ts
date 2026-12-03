import { BRAND, FREE_SHIPPING_ABOVE, FLAT_SHIPPING } from "@/lib/site";

export type PolicySection = { heading: string; body: string[] };
export type Policy = {
  slug: string;
  title: string;
  accent: string;
  eyebrow: string;
  lead: string;
  sections: PolicySection[];
};

/**
 * Starter policy copy. These four pages are required before Razorpay will
 * activate an account. Have the client's CA or lawyer review the text and
 * fill the bracketed placeholders before go-live.
 */
export const POLICIES: Policy[] = [
  {
    slug: "shipping",
    title: "Shipping &",
    accent: "delivery",
    eyebrow: "HOW IT GETS THERE",
    lead: "Where we deliver, how long it takes, and what happens when a date really matters.",
    sections: [
      {
        heading: "Where we deliver",
        body: [
          "We deliver across India through tracked courier partners. Enter a pincode on any product page to check serviceability before you order.",
          "If your pincode isn't covered, message us — we can often arrange something."
        ]
      },
      {
        heading: "Dispatch and delivery times",
        body: [
          "Most gifts are dispatched within 1–3 working days. Personalised items (name printing, engraving, photo gifts) take 1–2 working days longer; the dispatch time is shown on each product page.",
          "Standard delivery is 4–6 working days after dispatch. Express delivery is 2–3 working days and is available in metro pincodes.",
          "Working days exclude Sundays and public holidays. Courier networks slow down around major festivals, so order early when a date matters."
        ]
      },
      {
        heading: "Choosing a delivery date",
        body: [
          "Select \"Pick a delivery date\" at checkout and choose any date at least three days ahead. We schedule the dispatch so the parcel arrives on or just before that date.",
          "We treat a chosen date as a target, not a guarantee — couriers can be delayed by weather, strikes or congestion, and we would rather say so than promise what we don't control."
        ]
      },
      {
        heading: "Shipping charges",
        body: [
          `Standard delivery is free on orders over ₹${FREE_SHIPPING_ABOVE.toLocaleString("en-IN")}. Below that, standard delivery is ₹${FLAT_SHIPPING}.`,
          "Express and date-scheduled delivery are charged separately and shown at checkout before you pay."
        ]
      },
      {
        heading: "The price is never in the parcel",
        body: [
          "Every order ships with a packing slip that shows no prices. The GST invoice is emailed to the person who paid, never included in the box.",
          "If you are sending the gift directly to someone else, enter their address at checkout and we will address the parcel to them."
        ]
      },
      {
        heading: "Tracking",
        body: [
          "You'll receive an email with a courier tracking link as soon as the parcel is picked up. You can also check your order status on our track order page using the order number.",
          `Still unsure where it is? WhatsApp us on ${BRAND.phone} with your order number.`
        ]
      }
    ]
  },
  {
    slug: "refund",
    title: "Returns &",
    accent: "refunds",
    eyebrow: "IF SOMETHING ISN'T RIGHT",
    lead: "What we replace, what we can't take back, and how quickly money comes back to you.",
    sections: [
      {
        heading: "Damaged or incorrect items",
        body: [
          "If a gift arrives damaged, or we sent the wrong item, we replace it in full at no cost to you.",
          "Send a photo of the item and the outer packaging within 48 hours of delivery, to " + BRAND.email + " or on WhatsApp, along with your order number. We arrange the replacement or a full refund — your choice."
        ]
      },
      {
        heading: "What can't be returned",
        body: [
          "Personalised items — anything with a name, photo, engraving or custom message — cannot be returned or exchanged, because they cannot be resold.",
          "Perishables such as chocolates, baked goods, fresh flowers and plants cannot be returned once delivered.",
          "Gifts that have been used, or returned without their original packaging, cannot be accepted.",
          "We state this on the product page before you buy, so there are no surprises afterwards."
        ]
      },
      {
        heading: "Change of mind",
        body: [
          "Gifting is personal, and almost every item we sell is either personalised, perishable or wrapped to order. For that reason we do not accept returns for change of mind.",
          "If you've ordered by mistake, contact us within 2 hours of placing the order and before dispatch — we will cancel and refund in full where we can."
        ]
      },
      {
        heading: "Cancellations",
        body: [
          "Orders can be cancelled free of charge before dispatch, unless production of a personalised item has already started.",
          "Once a parcel has been handed to the courier it cannot be cancelled."
        ]
      },
      {
        heading: "How refunds are paid",
        body: [
          "Approved refunds are returned to the original payment method. Bank processing usually takes 5–7 working days after we initiate the refund.",
          "Delivery charges are refunded when the fault is ours. They are not refunded on a cancellation requested after dispatch."
        ]
      }
    ]
  },
  {
    slug: "terms",
    title: "Terms of",
    accent: "service",
    eyebrow: "THE AGREEMENT",
    lead: "The rules that apply when you order from this website.",
    sections: [
      {
        heading: "Who you are buying from",
        body: [
          `This website is operated by ${BRAND.name} [registered legal entity name], [registered address], GSTIN [GSTIN].`,
          "By placing an order you agree to these terms. If you do not agree with them, please do not use the site.",
          "[Confirm the legal entity name, registered address and GSTIN before go-live — these must match the bank account and the payment gateway registration.]"
        ]
      },
      {
        heading: "Products and pricing",
        body: [
          "All prices are in Indian Rupees and inclusive of applicable GST unless stated otherwise. A GST invoice is emailed with every order.",
          "Product photographs are representative. Because gifts are hand-assembled and some components are seasonal, we may substitute an item of equal or greater value, and we will tell you when we do.",
          "We may change prices at any time. The price that applies to your order is the one shown at the moment you pay."
        ]
      },
      {
        heading: "Orders and acceptance",
        body: [
          "Placing an order is an offer to buy. A contract is formed when we confirm the order by email.",
          "We may decline or cancel an order — with a full refund — if an item is unavailable, if a price was listed in error, or if we cannot deliver to the address given."
        ]
      },
      {
        heading: "Personalisation",
        body: [
          "You are responsible for the spelling and content of any name, message or image you submit. We print exactly what you send.",
          "We will not print content that is unlawful, offensive, or that infringes someone else's trademark or copyright, and we will refund an order rather than print it."
        ]
      },
      {
        heading: "Delivery",
        body: [
          "Delivery timelines are estimates, not guarantees. Risk passes to you on delivery to the address you provided.",
          "If an address is incorrect or nobody is available to receive the parcel across the courier's attempts, a redelivery charge may apply."
        ]
      },
      {
        heading: "Liability",
        body: [
          "Our liability for any order is limited to the amount you paid for it. We are not liable for indirect or consequential loss, including a gift arriving after an occasion.",
          "Nothing in these terms limits any right you have under Indian consumer law."
        ]
      },
      {
        heading: "Governing law",
        body: [
          "These terms are governed by the laws of India. Disputes are subject to the exclusive jurisdiction of the courts at [city].",
          "[Confirm the jurisdiction city with your lawyer before go-live.]"
        ]
      }
    ]
  },
  {
    slug: "privacy",
    title: "Privacy",
    accent: "policy",
    eyebrow: "YOUR INFORMATION",
    lead: "What we collect, why we collect it, and what we never do with it.",
    sections: [
      {
        heading: "What we collect",
        body: [
          "When you order, we collect your name, email address, phone number and delivery address — and, where you are sending a gift directly, the recipient's name, phone number and address.",
          "When you browse, we collect standard analytics data such as pages viewed and approximate location, through Google Analytics and the Meta Pixel.",
          "We do not store your card or UPI details. Payments are processed by our payment gateway, which handles that data directly."
        ]
      },
      {
        heading: "Why we collect it",
        body: [
          "To process and deliver your order, send confirmations and tracking updates, issue a GST invoice, and answer your questions.",
          "To understand which pages and products people find useful, so we can improve the site.",
          "To send marketing email only where you have opted in. Every marketing email has a one-click unsubscribe."
        ]
      },
      {
        heading: "Who we share it with",
        body: [
          "Courier partners, to deliver your order. Our payment gateway, to take payment. Our email provider, to send order and marketing email. Analytics providers, as described above.",
          "We do not sell your personal information, and we do not share it with anyone else for their own marketing."
        ]
      },
      {
        heading: "Recipient information",
        body: [
          "When you give us a recipient's details we use them only to deliver that gift. We do not add recipients to any marketing list."
        ]
      },
      {
        heading: "How long we keep it",
        body: [
          "Order records are kept as long as tax and accounting law requires. Marketing contacts are kept until you unsubscribe."
        ]
      },
      {
        heading: "Your choices",
        body: [
          `Write to ${BRAND.email} to see what we hold about you, correct it, or ask us to delete it. We respond within 30 days.`,
          "You can refuse analytics cookies through your browser settings at any time."
        ]
      }
    ]
  }
];

export const policyBySlug = (slug: string) => POLICIES.find(p => p.slug === slug);
