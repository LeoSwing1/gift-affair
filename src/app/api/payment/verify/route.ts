import { NextRequest, NextResponse } from "next/server";
import { getPrisma, type Row } from "@/lib/prisma";
import { verifyPaymentSignature } from "@/lib/integrations/razorpay";
import { orderEmailHtml, sendBrevoEmail } from "@/lib/brevo";
import { notifyOrderConfirmed } from "@/lib/integrations/whatsapp";
import { createShipment, shiprocketReady } from "@/lib/integrations/shiprocket";
import { BRAND } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * Called by the browser once Razorpay checkout succeeds.
 * The order is only marked paid when the signature verifies — a client
 * saying "paid" is never enough.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const { orderNumber, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body ?? {};

  if (!orderNumber || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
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

  const order: Row = await prisma.order.update({
    where: { orderNumber },
    data: { paymentStatus: "PAID", status: "CONFIRMED", razorpayPaymentId: razorpay_payment_id },
    include: { items: true }
  });

  /* downstream notifications must never fail the payment */
  const rupees = (order.totalPaise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

  await sendBrevoEmail({
    to: order.email,
    name: order.customerName,
    subject: `Your ${BRAND.name} order ${order.orderNumber} is confirmed`,
    htmlContent: orderEmailHtml({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      totalPaise: order.totalPaise,
      items: order.items.map((i: Row) => ({ productName: i.productName, quantity: i.quantity })),
      status: "CONFIRMED"
    })
  }).catch(() => null);

  await notifyOrderConfirmed(order.phone, order.customerName, order.orderNumber, rupees).catch(() => null);

  if (shiprocketReady()) {
    const address = (order.addressJson ?? {}) as Row;
    await createShipment({
      orderNumber: order.orderNumber,
      orderDate: new Date(order.createdAt ?? Date.now()).toISOString().slice(0, 10),
      customerName: order.customerName,
      email: order.email,
      phone: order.phone,
      address: {
        line1: address.line1 ?? "", line2: address.line2 ?? "",
        city: address.city ?? "", state: address.state ?? "", pincode: address.pincode ?? ""
      },
      items: order.items.map((i: Row) => ({
        name: i.productName, sku: i.productSlug ?? i.productName,
        units: i.quantity, sellingPrice: (i.unitPricePaise ?? 0) / 100
      })),
      subTotal: order.totalPaise / 100,
      weightKg: 1.2
    }).catch(() => null);
  }

  return NextResponse.json({ ok: true, orderNumber: order.orderNumber, status: "CONFIRMED" });
}
