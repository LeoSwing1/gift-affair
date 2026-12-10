/**
 * WhatsApp Business API (Meta Cloud API shape — AiSensy, Interakt and Wati
 * all proxy this). Inert without WHATSAPP_TOKEN and a phone id
 * (WHATSAPP_PHONE_ID or WHATSAPP_PHONE_NUMBER_ID — both are accepted).
 *
 * Template messages are the only thing Meta allows outside a 24-hour
 * customer-initiated window, so order updates must use approved templates.
 * Submit these three in Meta Business Manager before go-live:
 *   ga_order_confirmed, ga_order_shipped, ga_cart_reminder
 */

const TOKEN = process.env.WHATSAPP_TOKEN || process.env.WHATSAPP_API_KEY || "";
const PHONE_ID = process.env.WHATSAPP_PHONE_ID
  || process.env.WHATSAPP_PHONE_NUMBER_ID   // the name Meta's own console uses
  || process.env.WHATSAPP_SENDER_ID
  || "";
const VERSION = "v21.0";

export const whatsappReady = () => Boolean(TOKEN && PHONE_ID);

const toE164 = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;       // India default
  return digits.replace(/^0+/, "");
};

async function send(payload: Record<string, unknown>) {
  if (!whatsappReady()) return { sent: false as const, reason: "not_configured" as const };
  try {
    const response = await fetch(`https://graph.facebook.com/${VERSION}/${PHONE_ID}/messages`, {
      method: "POST",
      headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", ...payload }),
      cache: "no-store"
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("WhatsApp send failed", response.status, detail.slice(0, 300));
      return { sent: false as const, reason: "provider_error" as const };
    }
    return { sent: true as const, data: await response.json() };
  } catch (error) {
    console.error("WhatsApp send error", error);
    return { sent: false as const, reason: "provider_error" as const };
  }
}

/** An approved template with positional {{1}}, {{2}}… body parameters. */
export function sendTemplate(to: string, template: string, params: string[] = [], language = "en") {
  return send({
    to: toE164(to),
    type: "template",
    template: {
      name: template,
      language: { code: language },
      components: params.length
        ? [{ type: "body", parameters: params.map(text => ({ type: "text", text })) }]
        : []
    }
  });
}

/** Free-form text — only valid inside a 24-hour customer-initiated window. */
export function sendText(to: string, body: string) {
  return send({ to: toE164(to), type: "text", text: { preview_url: false, body: body.slice(0, 4000) } });
}

export const notifyOrderConfirmed = (phone: string, name: string, orderNumber: string, total: string) =>
  sendTemplate(phone, "ga_order_confirmed", [name, orderNumber, total]);

export const notifyOrderShipped = (phone: string, name: string, orderNumber: string, courier: string, trackingUrl: string) =>
  sendTemplate(phone, "ga_order_shipped", [name, orderNumber, courier, trackingUrl]);
