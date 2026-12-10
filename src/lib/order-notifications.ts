import { getPrisma, type Row } from "@/lib/prisma";
import { orderEmailHtml, sendBrevoEmail } from "@/lib/brevo";
import { notifyOrderConfirmed } from "@/lib/integrations/whatsapp";
import { BRAND } from "@/lib/site";

/**
 * Everything that happens once an order is genuinely paid.
 *
 * Call this ONLY from the caller whose own updateMany flipped the order to
 * PAID. That update is the lock: exactly one of /api/payment/verify and the
 * Razorpay webhook can win it, so the customer is told once even though both
 * paths run for most orders.
 *
 * Nothing in here may throw. A failed email must never leave a paid order
 * looking unpaid, so every step is isolated and recorded instead.
 */
export async function announceConfirmedOrder(orderNumber: string, source: "checkout" | "webhook") {
  const prisma = getPrisma();
  if (!prisma) return;

  let order: Row;
  try {
    order = await prisma.order.findUnique({ where: { orderNumber }, include: { items: true } });
  } catch (error) {
    console.error("[order-notify] could not load order", orderNumber, error);
    return;
  }
  if (!order) return;

  const rupees = (order.totalPaise / 100).toLocaleString("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  });

  const log = (template: string, status: string, error?: string) =>
    prisma.emailEvent.create({
      data: { recipient: order.email || order.phone || "unknown", template, status, error: error?.slice(0, 500) }
    }).catch(() => undefined);

  /* 1 — the receipt */
  try {
    const sent = await sendBrevoEmail({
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
    });
    await log(`order_confirmed_email:${source}`, sent?.sent ? "sent" : (sent?.reason ?? "skipped"));
  } catch (error) {
    console.error("[order-notify] email failed", orderNumber, error);
    await log(`order_confirmed_email:${source}`, "failed", String(error));
  }

  /* 2 — the WhatsApp nudge, for the many customers who never open email */
  try {
    const result = await notifyOrderConfirmed(order.phone, order.customerName, order.orderNumber, rupees);
    await log(`order_confirmed_whatsapp:${source}`, result?.sent ? "sent" : (result?.reason ?? "skipped"));
  } catch (error) {
    console.error("[order-notify] whatsapp failed", orderNumber, error);
    await log(`order_confirmed_whatsapp:${source}`, "failed", String(error));
  }
}
