import crypto from "crypto";

/**
 * Razorpay: order creation and signature verification.
 *
 * Inert until RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set — every function
 * returns { ok: false, reason: "not_configured" } so the store still takes
 * orders (marked payment-pending) before the account is activated.
 */

const KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "";

export const razorpayReady = () => Boolean(KEY_ID && KEY_SECRET);

type Fail = { ok: false; reason: "not_configured" | "provider_error"; detail?: string };

const auth = () => "Basic " + Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64");

/** Create a Razorpay order. `amountPaise` must already include everything. */
export async function createRazorpayOrder(input: {
  amountPaise: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<{ ok: true; id: string; amount: number; currency: string; keyId: string } | Fail> {
  if (!razorpayReady()) return { ok: false, reason: "not_configured" };

  try {
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { authorization: auth(), "content-type": "application/json" },
      body: JSON.stringify({
        amount: Math.round(input.amountPaise),
        currency: "INR",
        receipt: input.receipt.slice(0, 40),
        notes: input.notes ?? {}
      }),
      cache: "no-store"
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("Razorpay order failed", response.status, detail.slice(0, 400));
      return { ok: false, reason: "provider_error", detail: detail.slice(0, 200) };
    }
    const data = await response.json();
    return { ok: true, id: data.id, amount: data.amount, currency: data.currency, keyId: KEY_ID };
  } catch (error) {
    console.error("Razorpay order error", error);
    return { ok: false, reason: "provider_error" };
  }
}

/**
 * Verify the signature the browser returns after checkout.
 * Never mark an order paid without this returning true.
 */
export function verifyPaymentSignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  if (!KEY_SECRET) return false;
  const expected = crypto
    .createHmac("sha256", KEY_SECRET)
    .update(`${input.orderId}|${input.paymentId}`)
    .digest("hex");
  return timingSafeEqual(expected, input.signature);
}

/** Verify a webhook delivery from Razorpay. */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  if (!WEBHOOK_SECRET) return false;
  const expected = crypto.createHmac("sha256", WEBHOOK_SECRET).update(rawBody).digest("hex");
  return timingSafeEqual(expected, signature);
}

/** Refund a captured payment, in full or in part. */
export async function refundPayment(paymentId: string, amountPaise?: number) {
  if (!razorpayReady()) return { ok: false as const, reason: "not_configured" as const };
  try {
    const response = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}/refund`, {
      method: "POST",
      headers: { authorization: auth(), "content-type": "application/json" },
      body: JSON.stringify(amountPaise ? { amount: Math.round(amountPaise) } : {}),
      cache: "no-store"
    });
    if (!response.ok) return { ok: false as const, reason: "provider_error" as const };
    return { ok: true as const, data: await response.json() };
  } catch {
    return { ok: false as const, reason: "provider_error" as const };
  }
}

function timingSafeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

export async function capturedPayment(id: string, orderId: string, amount: number): Promise<boolean> {
  if (!razorpayReady() || typeof id !== "string" || !/^pay_[a-zA-Z0-9]+$/.test(id)) return false;
  try {
    const r = await fetch(`https://api.razorpay.com/v1/payments/${id}`, {headers:{authorization:auth()},cache:"no-store"});
    if (!r.ok) return false;
    const p = await r.json();
    return p.status === "captured" && p.order_id === orderId && p.amount === amount && p.currency === "INR";
  } catch { return false; }
}
