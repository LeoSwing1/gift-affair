import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/integrations/razorpay";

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
    payload?: { payment?: { entity?: { id?: string; notes?: Record<string, string> } } };
  };
  const payment = event.payload?.payment?.entity;
  const orderNumber = payment?.notes?.orderNumber;
  if (!orderNumber) return NextResponse.json({ ok: true, note: "no order reference" });

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ ok: true, note: "no database" });

  if (event.event === "payment.captured") {
    await prisma.order.updateMany({
      where: { orderNumber, paymentStatus: { not: "PAID" } },
      data: { paymentStatus: "PAID", status: "CONFIRMED", razorpayPaymentId: payment?.id }
    }).catch(() => null);
  } else if (event.event === "payment.failed") {
    await prisma.order.updateMany({
      where: { orderNumber },
      data: { paymentStatus: "FAILED" }
    }).catch(() => null);
  }

  return NextResponse.json({ ok: true });
}
