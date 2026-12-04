type MailInput = { to: string; name?: string; subject: string; htmlContent: string; textContent?: string; replyTo?: { email: string; name?: string } };

export async function sendBrevoEmail(input: MailInput) {
  const key = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "Gift Affairs";
  if (!key || !senderEmail) {
    console.warn("Brevo email skipped: BREVO_API_KEY / BREVO_SENDER_EMAIL not configured");
    return { sent: false, reason: "not_configured" as const };
  }
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: senderName, email: senderEmail }, to: [{ email: input.to, name: input.name }], replyTo: input.replyTo, subject: input.subject, htmlContent: input.htmlContent, textContent: input.textContent }),
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error("Brevo send failed", response.status, detail.slice(0, 500));
    return { sent: false, reason: "provider_error" as const };
  }
  return { sent: true as const, data: await response.json().catch(() => ({})) };
}

export function orderEmailHtml(order: { orderNumber: string; customerName: string; totalPaise: number; items: { productName: string; quantity: number }[]; status?: string; courierName?: string | null; trackingNumber?: string | null; trackingUrl?: string | null }) {
  const amount = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(order.totalPaise / 100);
  const rows = order.items.map(item => `<tr><td style="padding:10px 0;border-bottom:1px solid #eee">${escapeHtml(item.productName)}</td><td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right">× ${item.quantity}</td></tr>`).join("");
  return `<div style="font-family:Arial,sans-serif;color:#291522;max-width:600px;margin:auto;padding:28px"><p style="letter-spacing:3px;color:#c2185b;font-size:11px">GIFT AFFAIRS</p><h1 style="font-family:Georgia,serif;font-weight:normal">A little joy is on its way.</h1><p>Dear ${escapeHtml(order.customerName)},</p><p>We have received your order <strong>${escapeHtml(order.orderNumber)}</strong>. Payment status is pending; no payment has been captured through this checkout yet.</p><table style="width:100%;border-collapse:collapse">${rows}</table><p style="display:flex;justify-content:space-between"><strong>Order total</strong><strong>${amount}</strong></p><p><strong>Current status:</strong> ${escapeHtml(order.status || "PENDING")}</p>${order.courierName || order.trackingNumber ? `<p><strong>Courier:</strong> ${escapeHtml(order.courierName || "To be assigned")}<br/><strong>Tracking ID:</strong> ${escapeHtml(order.trackingNumber || "Pending")}</p>` : ""}${order.trackingUrl ? `<p><a href="${escapeHtml(order.trackingUrl)}" style="color:#c2185b">Track your gift</a></p>` : ""}<p style="color:#806d78;font-size:12px">We will send another update when your order status changes.</p></div>`;
}
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]!)); }
