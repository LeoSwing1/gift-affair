"use client";

/**
 * Browser side of Razorpay checkout.
 * Returns "not_configured" when no public key is set, so the caller can fall
 * back to recording the order as payment-pending.
 */

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

declare global {
  interface Window { Razorpay?: new (options: Record<string, unknown>) => { open: () => void } }
}

export const razorpayConfigured = () => Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);

function loadScript() {
  return new Promise<boolean>(resolve => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function payWithRazorpay(input: {
  orderNumber: string;
  name: string;
  email: string;
  phone: string;
}): Promise<{ status: "paid" | "pending" | "dismissed" | "failed"; message?: string }> {
  if (!razorpayConfigured()) return { status: "pending", message: "not_configured" };

  const created = await fetch("/api/payment/create", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ orderNumber: input.orderNumber })
  }).then(r => r.json()).catch(() => null);

  if (!created?.ok) return { status: "pending", message: created?.reason ?? "could not start payment" };
  if (!(await loadScript())) return { status: "pending", message: "payment script blocked" };

  return new Promise(resolve => {
    const checkout = new window.Razorpay!({
      key: created.keyId,
      amount: created.amount,
      currency: created.currency,
      order_id: created.razorpayOrderId,
      name: "Gift Affairs",
      description: `Order ${input.orderNumber}`,
      prefill: { name: input.name, email: input.email, contact: input.phone },
      theme: { color: "#8e3cc0" },
      modal: { ondismiss: () => resolve({ status: "dismissed" }) },
      handler: async (response: RazorpayResponse) => {
        const verified = await fetch("/api/payment/verify", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ orderNumber: input.orderNumber, ...response })
        }).then(r => r.json()).catch(() => null);
        resolve(verified?.ok ? { status: "paid" } : { status: "failed", message: "We could not verify that payment." });
      }
    });
    checkout.open();
  });
}
