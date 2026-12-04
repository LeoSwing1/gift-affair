import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { getPrisma, type Row, type Tx } from "@/lib/prisma";
import { orderEmailHtml, sendBrevoEmail } from "@/lib/brevo";

const statuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED"];
export async function GET() {
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "unavailable", error: "Database is not configured yet.", products: [], orders: [] }, { status: 503 });
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orders = await prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" }, take: 200 });
  return NextResponse.json({ orders });
}
export async function PATCH(request: NextRequest) {
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "unavailable", error: "Database is not configured yet.", products: [], orders: [] }, { status: 503 });
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body?.id || !statuses.includes(body.status)) return NextResponse.json({ error: "Valid order id and status are required" }, { status: 400 });
  if (body.trackingUrl !== undefined && body.trackingUrl !== "" && (typeof body.trackingUrl !== "string" || !body.trackingUrl.startsWith("https://"))) return NextResponse.json({ error: "Tracking URL must use HTTPS" }, { status: 400 });
  const order = await prisma.$transaction(async (tx: Tx) => {
    const previous = await tx.order.findUnique({ where: { id: body.id }, include: { items: true } });
    if (!previous) throw new Error("ORDER_NOT_FOUND");
    if (previous.status === "CANCELLED" && body.status !== "CANCELLED") throw new Error("CANCELLED_ORDER_LOCKED");
    if (body.status === "CANCELLED" && previous.status !== "CANCELLED") {
      for (const item of previous.items) await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
    }
    return tx.order.update({ where: { id: body.id }, data: { status: body.status, ...(typeof body.trackingNumber === "string" ? { trackingNumber: body.trackingNumber } : {}), ...(typeof body.trackingUrl === "string" ? { trackingUrl: body.trackingUrl } : {}), ...(typeof body.courierName === "string" ? { courierName: body.courierName } : {}) }, include: { items: true } });
  });
  const mail = await sendBrevoEmail({ to: order.email, name: order.customerName, subject: `Your Gift Affairs order ${order.orderNumber} update`, htmlContent: orderEmailHtml(order) });
  await prisma.emailEvent.create({ data: { recipient: order.email, template: "order_status_update", status: mail.sent ? "SENT" : "SKIPPED", error: mail.sent ? null : mail.reason } }).catch(() => undefined);
  return NextResponse.json({ order, email: mail.sent ? "sent" : mail.reason });
}
