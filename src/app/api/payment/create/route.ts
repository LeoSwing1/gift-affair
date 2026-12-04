import { NextRequest, NextResponse } from "next/server";
import { getPrisma, type Row } from "@/lib/prisma";
import { createRazorpayOrder, razorpayReady } from "@/lib/integrations/razorpay";

export const dynamic = "force-dynamic";

/** Creates a Razorpay order for an order we have already priced server-side. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const orderNumber = typeof body?.orderNumber === "string" ? body.orderNumber.slice(0, 40) : "";
  if (!orderNumber) return NextResponse.json({ error: "Missing order number" }, { status: 400 });

  if (!razorpayReady()) {
    return NextResponse.json(
      { ok: false, reason: "not_configured", message: "Razorpay keys are not set yet; the order stays payment-pending." },
      { status: 200 }
    );
  }

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });

  const order: Row = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.paymentStatus === "PAID") return NextResponse.json({ error: "Already paid" }, { status: 409 });

  const created = await createRazorpayOrder({
    amountPaise: order.totalPaise,
    receipt: order.orderNumber,
    notes: { orderNumber: order.orderNumber, email: order.email }
  });
  if (!created.ok) return NextResponse.json({ error: "Could not start payment", reason: created.reason }, { status: 502 });

  await prisma.order.update({
    where: { orderNumber },
    data: { razorpayOrderId: created.id }
  }).catch(() => { /* paymentRef may not exist on older schemas */ });

  return NextResponse.json({
    ok: true,
    razorpayOrderId: created.id,
    amount: created.amount,
    currency: created.currency,
    keyId: created.keyId
  });
}
