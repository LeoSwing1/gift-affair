import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { getPrisma, type Row, type Tx } from "@/lib/prisma";
import { orderEmailHtml, sendBrevoEmail } from "@/lib/brevo";

const statuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED"];
export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "unavailable", error: "Database is not configured yet.", products: [], orders: [] }, { status: 503 });
  const orders = await prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" }, take: 200 });
  return NextResponse.json({ orders });
}
export async function PATCH(request: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "unavailable", error: "Database is not configured yet.", products: [], orders: [] }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body?.id || !statuses.includes(body.status)) return NextResponse.json({ error: "Valid order id and status are required" }, { status: 400 });
  if (body.trackingUrl !== undefined && body.trackingUrl !== "" && (typeof body.trackingUrl !== "string" || !body.trackingUrl.startsWith("https://"))) return NextResponse.json({ error: "Tracking URL must use HTTPS" }, { status: 400 });
  try {
  const order = await prisma.$transaction(async (tx: Tx) => {
    const previous = await tx.order.findUnique({ where: { id: body.id }, include: { items: true } });
    if (!previous) throw new Error("ORDER_NOT_FOUND");
    const transitions: Record<string,string[]> = {PENDING:["CANCELLED"],CONFIRMED:["PROCESSING"],PROCESSING:["SHIPPED"],SHIPPED:["OUT_FOR_DELIVERY","DELIVERED"],OUT_FOR_DELIVERY:["DELIVERED"],DELIVERED:["RETURNED"]};
    if (body.status !== previous.status && !(transitions[previous.status] || []).includes(body.status)) throw new Error("INVALID_TRANSITION");
    if (!["PENDING","CANCELLED"].includes(body.status) && previous.paymentStatus !== "PAID") throw new Error("PAYMENT_REQUIRED");
    if (previous.status === "CANCELLED" && body.status !== "CANCELLED") throw new Error("CANCELLED_ORDER_LOCKED");
    if (body.status === "CANCELLED" && previous.status !== "CANCELLED") {
      if (previous.paymentStatus === "PAID" || previous.razorpayOrderId || previous.paymentInitiatedAt) throw new Error("PAYMENT_RECONCILIATION_REQUIRED");
      const claim = await tx.order.updateMany({where:{id:body.id,status:previous.status,paymentStatus:previous.paymentStatus,razorpayOrderId:null,paymentInitiatedAt:null},data:{status:"CANCELLED"}});
      if (!claim.count) throw new Error("ORDER_STATE_CHANGED");
      for (const item of previous.items) await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
    }
    return tx.order.update({ where: { id: body.id, status: body.status === "CANCELLED" ? "CANCELLED" : previous.status, paymentStatus: previous.paymentStatus }, data: { status: body.status, ...(typeof body.trackingNumber === "string" ? { trackingNumber: body.trackingNumber } : {}), ...(typeof body.trackingUrl === "string" ? { trackingUrl: body.trackingUrl } : {}), ...(typeof body.courierName === "string" ? { courierName: body.courierName } : {}) }, include: { items: true } });
  });
  const mail = await sendBrevoEmail({ to: order.email, name: order.customerName, subject: `Your Gift Affairs order ${order.orderNumber} update`, htmlContent: orderEmailHtml(order) });
  await prisma.emailEvent.create({ data: { recipient: order.email, template: "order_status_update", status: mail.sent ? "SENT" : "SKIPPED", error: mail.sent ? null : mail.reason } }).catch(() => undefined);
  return NextResponse.json({ order, email: mail.sent ? "sent" : mail.reason });
  } catch { return NextResponse.json({error:"Order transition rejected or state changed; refresh and reconcile payment before retrying."},{status:409}); }
}
