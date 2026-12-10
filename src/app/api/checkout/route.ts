import { NextRequest, NextResponse } from "next/server";
import { getPrisma, type Row, type Tx } from "@/lib/prisma";
import { orderEmailHtml, sendBrevoEmail } from "@/lib/brevo";
import { applyCoupon, GIFT_WRAPS, shippingFor } from "@/lib/site";
import { randomBytes } from "node:crypto";
import { razorpayReady } from "@/lib/integrations/razorpay";
import { checkServiceability } from "@/lib/integrations/shiprocket";
import { liveCoupons } from "@/lib/coupons-server";

const DELIVERY_IDS = ["standard", "express", "scheduled"] as const;
export async function POST(request: NextRequest) {
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "unavailable", error: "Database is not configured yet.", products: [], orders: [] }, { status: 503 });
  if (process.env.NODE_ENV === "production" && (!razorpayReady() || !process.env.RAZORPAY_WEBHOOK_SECRET || process.env.ENABLE_LIVE_CHECKOUT !== "true")) return NextResponse.json({ error: "Online checkout is not open yet. Payment verification must be enabled before accepting live orders." }, { status: 503 });
  const body = await request.json().catch(() => null);
  const a = body?.address;
  const lines = body?.lines;
  if (!a || !Array.isArray(lines) || !lines.length || lines.length > 30) return NextResponse.json({ error: "Your basket or delivery details are incomplete" }, { status: 400 });
  if (typeof a.name !== "string" || !a.name.trim() || a.name.length > 100 || typeof a.email !== "string" || a.email.length > 254 || !/^\S+@\S+\.\S+$/.test(a.email) || typeof a.phone !== "string" || !/^[6-9]\d{9}$/.test(a.phone) || typeof a.pincode !== "string" || !/^\d{6}$/.test(a.pincode) || typeof a.line1 !== "string" || !a.line1.trim() || a.line1.length > 200 || typeof a.city !== "string" || !a.city.trim() || a.city.length > 100 || typeof a.state !== "string" || !a.state.trim() || a.state.length > 100) return NextResponse.json({ error: "Please enter valid recipient and delivery details" }, { status: 400 });
  if (body.requestedDeliveryDate) { const requested = new Date(body.requestedDeliveryDate); if (Number.isNaN(requested.getTime()) || requested.getTime() < new Date(new Date().toDateString()).getTime()) return NextResponse.json({ error: "Requested delivery date must be today or later" }, { status: 400 }); }
  const method = DELIVERY_IDS.includes(body.deliveryMethod) ? body.deliveryMethod as typeof DELIVERY_IDS[number] : "standard";
  const cleanLines = lines.map((line: any) => ({ slug: line && typeof line === "object" ? String(line.slug || "") : "", quantity: line && typeof line === "object" ? Number(line.quantity) : 0, giftWrap: Boolean(line && typeof line === "object" && line.giftWrap), wrap: line && typeof line.wrap === "string" ? line.wrap : "none", note: line && typeof line.note === "string" ? line.note.slice(0, 300) : "" }));
  if (cleanLines.some((line: any) => !line.slug || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20)) return NextResponse.json({ error: "One or more basket quantities are invalid" }, { status: 400 });
  if (process.env.NODE_ENV === "production") {
    const delivery = await checkServiceability(a.pincode);
    if (!delivery?.ok) return NextResponse.json({error:"Delivery could not be confirmed for this pincode"},{status:503});
  }
  try {
    const created = await prisma.$transaction(async (tx: Tx) => {
      const slugs = [...new Set(cleanLines.map((line: any) => line.slug))];
      const products = await tx.product.findMany({ where: { slug: { in: slugs }, active: true } });
      if (products.length !== slugs.length) throw new Error("PRODUCT_UNAVAILABLE");
      const bySlug = new Map<string, Row>((products as Row[]).map((product: Row) => [product.slug, product]));
      let subtotalPaise = 0;
      const orderItems = cleanLines.map((line: any) => {
        const product = bySlug.get(line.slug)!;
        if (product.stock < line.quantity) throw new Error(`OUT_OF_STOCK:${product.name}`);
        subtotalPaise += product.pricePaise * line.quantity;
        return { productId: product.id, productName: product.name,
        productSlug: product.slug, unitPricePaise: product.pricePaise, quantity: line.quantity, giftWrap: line.giftWrap, giftNote: line.note || null };
      });
      for (const line of cleanLines) {
        const product = bySlug.get(line.slug)!;
        const updated = await tx.product.updateMany({ where: { id: product.id, stock: { gte: line.quantity }, active: true }, data: { stock: { decrement: line.quantity } } });
        if (updated.count !== 1) throw new Error(`OUT_OF_STOCK:${product.name}`);
      }
      const wrapPaise = cleanLines.reduce((sum: number, line: any) => {
        const option = GIFT_WRAPS.find(w => w.id === line.wrap);
        return sum + (option ? option.price * 100 * line.quantity : 0);
      }, 0);
      const shippingPaise = shippingFor((subtotalPaise + wrapPaise) / 100, method) * 100;

      let discountPaise = 0;
      let couponCode: string | null = null;
      let freeShipping = false;
      if (typeof body.coupon === "string" && body.coupon.trim()) {
        const result = applyCoupon(body.coupon, (subtotalPaise + wrapPaise) / 100, await liveCoupons());
        if (result.ok) {
          discountPaise = (result.discount ?? 0) * 100;
          couponCode = result.coupon.code;
          freeShipping = Boolean(result.freeShipping);
        }
      }
      const shippingCharged = freeShipping ? 0 : shippingPaise;
      const totalPaise = Math.max(0, subtotalPaise + wrapPaise + shippingCharged - discountPaise);

      const orderNumber = `GA-${Date.now().toString(36).toUpperCase()}-${randomBytes(10).toString("hex").toUpperCase()}`;
      const recipient = body.recipient && typeof body.recipient === "object" ? {
        name: String(body.recipient.name || "").slice(0, 100),
        phone: String(body.recipient.phone || "").slice(0, 15),
        line1: String(body.recipient.line1 || "").slice(0, 200),
        line2: String(body.recipient.line2 || "").slice(0, 200),
        city: String(body.recipient.city || "").slice(0, 100),
        state: String(body.recipient.state || "").slice(0, 100),
        pincode: String(body.recipient.pincode || "").slice(0, 6)
      } : null;

      return tx.order.create({ data: {
        orderNumber,
        customerName: a.name.trim(),
        email: a.email.trim().toLowerCase(),
        phone: a.phone,
        addressJson: { pincode: a.pincode, line1: a.line1, line2: typeof a.line2 === "string" ? a.line2.slice(0, 200) : "", city: a.city.trim(), state: a.state.trim(), landmark: typeof a.landmark === "string" ? a.landmark.slice(0, 100) : "" },
        recipientJson: recipient,
        subtotalPaise,
        giftWrapPaise: wrapPaise,
        shippingPaise: shippingCharged,
        discountPaise,
        couponCode,
        giftMessage: typeof body.giftMessage === "string" ? body.giftMessage.slice(0, 300) : null,
        hidePrice: body.hidePrice !== false,
        deliveryMethod: method.toUpperCase(),
        requestedDeliveryDate: body.requestedDeliveryDate ? new Date(body.requestedDeliveryDate) : null,
        totalPaise,
        reservationExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
        status: "PENDING",
        paymentStatus: "UNPAID",
        items: { create: orderItems }
      }, include: { items: true } });
    }, { maxWait: 10000, timeout: 20000 });
    const mail = await sendBrevoEmail({ to: created.email, name: created.customerName, subject: `We received your Gift Affairs order ${created.orderNumber}`, htmlContent: orderEmailHtml(created) });
    await prisma.emailEvent.create({ data: { recipient: created.email, template: "order_received", status: mail.sent ? "SENT" : "SKIPPED", providerId: mail.sent ? String((mail as any).data?.messageId || "") : null, error: mail.sent ? null : mail.reason } }).catch(() => undefined);
    return NextResponse.json({ ok: true, orderNumber: created.orderNumber, totalPaise: created.totalPaise, email: mail.sent ? "sent" : "not_configured" }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "ORDER_FAILED";
    if (message.startsWith("OUT_OF_STOCK:")) return NextResponse.json({ error: `${message.split(":")[1]} does not have enough stock. Please update your basket.` }, { status: 409 });
    if (message === "PRODUCT_UNAVAILABLE") return NextResponse.json({ error: "A product in your basket is no longer available" }, { status: 409 });
    console.error("Checkout order creation failed", error);
    return NextResponse.json({ error: "Order could not be created. Please try again." }, { status: 500 });
  }
}
