import { NextRequest, NextResponse } from "next/server";
import { getPrisma, type Row } from "@/lib/prisma";
import { verifyPaymentSignature, capturedPayment } from "@/lib/integrations/razorpay";
import { announceConfirmedOrder } from "@/lib/order-notifications";

export const dynamic = "force-dynamic";

/**
 * Called by the browser once Razorpay checkout succeeds.
 * The order is only marked paid when the signature verifies — a client
 * saying "paid" is never enough.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const { orderNumber, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body ?? {};

  if ([orderNumber, razorpay_order_id, razorpay_payment_id, razorpay_signature].some(v => typeof v !== "string" || !v || v.length > 128)) {
    return NextResponse.json({ error: "Missing payment details" }, { status: 400 });
  }

  const valid = verifyPaymentSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature
  });
  if (!valid) {
    console.error("Razorpay signature mismatch for", orderNumber);
    return NextResponse.json({ error: "Payment could not be verified" }, { status: 400 });
  }

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });

  const existing = await prisma.order.findUnique({where:{orderNumber}});
  if (!existing || existing.razorpayOrderId !== razorpay_order_id || existing.status === "CANCELLED") return NextResponse.json({error:"Order mismatch"},{status:409});
  if (existing.paymentStatus === "PAID") return NextResponse.json({ok:existing.razorpayPaymentId === razorpay_payment_id,orderNumber});
  if (!(await capturedPayment(razorpay_payment_id, razorpay_order_id, existing.totalPaise))) return NextResponse.json({error:"Payment not captured"},{status:409});
  const changed = await prisma.order.updateMany({where:{orderNumber,razorpayOrderId:razorpay_order_id,paymentStatus:{not:"PAID"},status:"PENDING"},data:{paymentStatus:"PAID",status:"CONFIRMED",razorpayPaymentId:razorpay_payment_id}});
  if (!changed.count) return NextResponse.json({error:"Order state changed; check tracking"},{status:409});
  /* This caller won the updateMany above, so it owns the notifications.
     They must never fail the payment, hence no await on the result path. */
  await announceConfirmedOrder(orderNumber, "checkout");

  return NextResponse.json({ ok: true, orderNumber, status: "CONFIRMED" });
}
