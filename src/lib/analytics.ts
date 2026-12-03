/**
 * One event layer for GA4, Meta Pixel and GTM.
 *
 * Nothing here throws when the tags are absent, so the site behaves
 * identically before the client's IDs are added. Set these in `.env`:
 *   NEXT_PUBLIC_GA4_ID, NEXT_PUBLIC_META_PIXEL_ID, NEXT_PUBLIC_GTM_ID
 */

type Params = Record<string, unknown>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || "";
export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "";

/** GA4 event name -> Meta Pixel standard event name. */
const META_EQUIVALENT: Record<string, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
  search: "Search",
  generate_lead: "Lead",
  sign_up: "CompleteRegistration",
  add_to_wishlist: "AddToWishlist"
};

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", event, params);
    window.dataLayer?.push({ event, ...params });
    const meta = META_EQUIVALENT[event];
    if (meta) window.fbq?.("track", meta, toMeta(params));
    else window.fbq?.("trackCustom", event, toMeta(params));
  } catch {
    /* analytics must never break the page */
  }
}

function toMeta(params: Params) {
  const items = (params.items as ItemParam[] | undefined) ?? [];
  return {
    value: params.value,
    currency: params.currency ?? "INR",
    content_type: "product",
    content_ids: items.map(i => i.item_id).filter(Boolean),
    contents: items.map(i => ({ id: i.item_id, quantity: i.quantity ?? 1, item_price: i.price }))
  };
}

export type ItemParam = {
  item_id: string;
  item_name: string;
  item_category?: string;
  price?: number;
  quantity?: number;
};

export const itemOf = (p: {
  slug: string; name: string; category?: string; price?: number;
}, quantity = 1): ItemParam => ({
  item_id: p.slug,
  item_name: p.name,
  item_category: p.category,
  price: p.price,
  quantity
});

export const analytics = {
  viewItem: (item: ItemParam) =>
    track("view_item", { currency: "INR", value: item.price, items: [item] }),

  viewItemList: (listName: string, items: ItemParam[]) =>
    track("view_item_list", { item_list_name: listName, items: items.slice(0, 20) }),

  selectItem: (listName: string, item: ItemParam) =>
    track("select_item", { item_list_name: listName, items: [item] }),

  addToCart: (item: ItemParam) =>
    track("add_to_cart", { currency: "INR", value: (item.price ?? 0) * (item.quantity ?? 1), items: [item] }),

  removeFromCart: (item: ItemParam) =>
    track("remove_from_cart", { currency: "INR", value: (item.price ?? 0) * (item.quantity ?? 1), items: [item] }),

  viewCart: (value: number, items: ItemParam[]) =>
    track("view_cart", { currency: "INR", value, items }),

  beginCheckout: (value: number, items: ItemParam[]) =>
    track("begin_checkout", { currency: "INR", value, items }),

  addShippingInfo: (value: number, tier: string, items: ItemParam[]) =>
    track("add_shipping_info", { currency: "INR", value, shipping_tier: tier, items }),

  addPaymentInfo: (value: number, type: string, items: ItemParam[]) =>
    track("add_payment_info", { currency: "INR", value, payment_type: type, items }),

  purchase: (orderNumber: string, value: number, shipping: number, items: ItemParam[]) =>
    track("purchase", { transaction_id: orderNumber, currency: "INR", value, shipping, items }),

  search: (term: string, results: number) =>
    track("search", { search_term: term, results }),

  filter: (name: string, value: string) =>
    track("filter_applied", { filter_name: name, filter_value: value }),

  lead: (source: string, extra: Params = {}) =>
    track("generate_lead", { lead_source: source, ...extra }),

  newsletter: (source: string) =>
    track("sign_up", { method: "newsletter", lead_source: source }),

  whatsapp: (context: string) => track("whatsapp_click", { context }),
  call: (context: string) => track("call_click", { context }),
  giftWrap: (option: string) => track("gift_wrap_selected", { option }),
  pincode: (pincode: string, serviceable: boolean) =>
    track("pincode_check", { pincode, serviceable })
};
