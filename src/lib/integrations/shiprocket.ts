/**
 * Shiprocket: serviceability and shipment creation.
 * Inert without SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD; callers fall back
 * to the static pincode list in src/lib/site.ts.
 */

const EMAIL = process.env.SHIPROCKET_EMAIL || "";
const PASSWORD = process.env.SHIPROCKET_PASSWORD || "";
const PICKUP_PINCODE = process.env.SHIPROCKET_PICKUP_PINCODE || "250001";
const BASE = "https://apiv2.shiprocket.in/v1/external";

export const shiprocketReady = () => Boolean(EMAIL && PASSWORD);

/* the token lasts ~10 days; cache it rather than logging in per request */
let token = "";
let tokenExpiry = 0;

async function login() {
  if (token && Date.now() < tokenExpiry) return token;
  const response = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`Shiprocket login failed: ${response.status}`);
  const data = await response.json();
  token = data.token;
  tokenExpiry = Date.now() + 8 * 24 * 60 * 60 * 1000;
  return token;
}

export async function call(path: string, init: RequestInit = {}) {
  const jwt = await login();
  const response = await fetch(`${BASE}${path}`, {
    ...init,
    signal: AbortSignal.timeout(20000),
    headers: { authorization: `Bearer ${jwt}`, "content-type": "application/json", ...(init.headers || {}) },
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`Shiprocket ${path} failed: ${response.status}`);
  return response.json();
}

export type Serviceability = {
  ok: boolean;
  source: "shiprocket" | "fallback";
  days?: number;
  courier?: string;
  codAvailable?: boolean;
};

/** Live serviceability for a delivery pincode. */
export async function checkServiceability(pincode: string, weightKg = 1): Promise<Serviceability | null> {
  if (!shiprocketReady()) return null;
  try {
    const data = await call(
      `/courier/serviceability/?pickup_postcode=${PICKUP_PINCODE}&delivery_postcode=${pincode}&cod=0&weight=${weightKg}`
    );
    const couriers = data?.data?.available_courier_companies ?? [];
    if (!couriers.length) return { ok: false, source: "shiprocket" };
    const best = couriers.reduce((a: { etd_days?: number }, b: { etd_days?: number }) =>
      (a.etd_days ?? 99) <= (b.etd_days ?? 99) ? a : b);
    return {
      ok: true,
      source: "shiprocket",
      days: best.etd_days,
      courier: best.courier_name,
      codAvailable: Boolean(best.cod)
    };
  } catch (error) {
    console.error("Shiprocket serviceability error", error);
    return null;
  }
}

export type ShipmentInput = {
  orderNumber: string;
  orderDate: string;
  customerName: string;
  email: string;
  phone: string;
  address: { line1: string; line2?: string; city: string; state: string; pincode: string };
  items: { name: string; sku: string; units: number; sellingPrice: number }[];
  subTotal: number;
  weightKg: number;
};

/** Create the order in Shiprocket so it can be picked up. */
export async function createShipment(input: ShipmentInput) {
  if (!shiprocketReady()) return { ok: false as const, reason: "not_configured" as const };
  try {
    const data = await call("/orders/create/adhoc", {
      method: "POST",
      body: JSON.stringify({
        order_id: input.orderNumber,
        order_date: input.orderDate,
        pickup_location: process.env.SHIPROCKET_PICKUP_NAME || "Primary",
        billing_customer_name: input.customerName,
        billing_last_name: "",
        billing_address: input.address.line1,
        billing_address_2: input.address.line2 || "",
        billing_city: input.address.city,
        billing_pincode: input.address.pincode,
        billing_state: input.address.state,
        billing_country: "India",
        billing_email: input.email,
        billing_phone: input.phone,
        shipping_is_billing: true,
        order_items: input.items.map(item => ({
          name: item.name, sku: item.sku, units: item.units,
          selling_price: item.sellingPrice, discount: 0, tax: 0, hsn: ""
        })),
        payment_method: "Prepaid",
        sub_total: input.subTotal,
        length: 25, breadth: 20, height: 15,
        weight: input.weightKg
      })
    });
    return { ok: true as const, shipmentId: data.shipment_id, orderId: data.order_id, status: data.status };
  } catch (error) {
    console.error("Shiprocket shipment error", error);
    return { ok: false as const, reason: "provider_error" as const };
  }
}

/** Current tracking state for a shipment. */
export async function trackShipment(shipmentId: string | number) {
  if (!shiprocketReady()) return null;
  try {
    const data = await call(`/courier/track/shipment/${shipmentId}`);
    const t = data?.tracking_data;
    return {
      status: t?.shipment_track?.[0]?.current_status ?? "Unknown",
      courier: t?.shipment_track?.[0]?.courier_name ?? "",
      trackingUrl: t?.track_url ?? "",
      awb: t?.shipment_track?.[0]?.awb_code ?? ""
    };
  } catch {
    return null;
  }
}
