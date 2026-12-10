import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/integrations/razorpay";
import { announceConfirmedOrder } from "@/lib/order-notifications";

export const dynamic = "force-dynamic";

/**
 * Razorpay webhook — the safety net when a customer closes the tab before
 * the browser can call /api/payment/verify.
 * Point Razorpay at /api/payment/webhook and subscribe to
 * payment.captured and payment.failed.
 */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";

  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(raw) as {
    event: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number; currency?: string; notes?: Record<string, string> } } };
  };
  const payment = event.payload?.payment?.entity;
  const orderNumber = payment?.notes?.orderNumber;
  if (!orderNumber) return NextResponse.json({ ok: true, note: "no order reference" });

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database unavailable" }, {status:503});
  if (!payment?.id || !payment.order_id) return NextResponse.json({error:"Missing payment reference"},{status:400});

  if (event.event === "payment.captured" && payment.currency === "INR" && Number.isInteger(payment.amount)) {
    const claimed = await prisma.order.updateMany({
      where: { orderNumber, razorpayOrderId: payment.order_id, totalPaise: payment.amount, status: "PENDING", paymentStatus: { not: "PAID" } },
      data: { paymentStatus: "PAID", status: "CONFIRMED", razorpayPaymentId: payment?.id }
    });
    /* Only the caller that actually flipped the row sends anything. When the
       customer stayed on the page, /api/payment/verify got there first and
       count is 0 — so the confirmation is never sent twice. Before this, the
       webhook marked the order paid and told the customer nothing at all. */
    if (claimed.count) await announceConfirmedOrder(orderNumber, "webhook");
  } else if (event.event === "payment.failed") {
    await prisma.order.updateMany({
      where: { orderNumber, razorpayOrderId: payment.order_id, status: "PENDING", paymentStatus: { not: "PAID" } },
      data: { paymentStatus: "FAILED" }
    });
  }

  return NextResponse.json({ ok: true });
}
