import { isAdmin } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Check, X } from "lucide-react";
import { CLIENT, outstanding } from "@/config/client";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Setup checklist", robots: { index: false, follow: false } };

type Row = { name: string; ready: boolean; detail: string; blocking?: boolean };

function integrations(): Row[] {
  const has = (...keys: string[]) => keys.every(k => Boolean(process.env[k]));
  return [
    { name: "Database (Postgres)", ready: has("DATABASE_URL"), blocking: true,
      detail: "DATABASE_URL. Without it the bundled catalogue is served and no order is stored." },
    { name: "Razorpay payments", ready: has("RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"), blocking: true,
      detail: "RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET. KYC takes 2–4 working days and needs the four policy pages live." },
    { name: "Razorpay webhook", ready: has("RAZORPAY_WEBHOOK_SECRET"),
      detail: "RAZORPAY_WEBHOOK_SECRET. Point Razorpay at /api/payment/webhook for payment.captured and payment.failed." },
    { name: "Brevo email", ready: has("BREVO_API_KEY", "BREVO_SENDER_EMAIL"), blocking: true,
      detail: "BREVO_API_KEY + BREVO_SENDER_EMAIL on a verified domain, or confirmations land in spam." },
    { name: "WhatsApp Business API", ready: has("WHATSAPP_TOKEN", "WHATSAPP_PHONE_ID"),
      detail: "WHATSAPP_TOKEN + WHATSAPP_PHONE_ID. Meta approval takes 3–7 days; templates ga_order_confirmed and ga_order_shipped must be approved." },
    { name: "Shiprocket", ready: has("SHIPROCKET_EMAIL", "SHIPROCKET_PASSWORD"),
      detail: "SHIPROCKET_EMAIL + SHIPROCKET_PASSWORD. Enables serviceability checks; shipment creation requires separate verification." },
    { name: "GA4", ready: has("NEXT_PUBLIC_GA4_ID"),
      detail: "NEXT_PUBLIC_GA4_ID. Set before any ad spend — this data cannot be backfilled." },
    { name: "Meta Pixel", ready: has("NEXT_PUBLIC_META_PIXEL_ID"),
      detail: "NEXT_PUBLIC_META_PIXEL_ID. Same: set it on day one." },
    { name: "Google Tag Manager", ready: has("NEXT_PUBLIC_GTM_ID"), detail: "NEXT_PUBLIC_GTM_ID. Optional." },
    { name: "Admin password", ready: has("ADMIN_PASSWORD"), blocking: true, detail: "ADMIN_PASSWORD guards this panel." }
  ];
}

export default async function SetupPage() {
  if (!await isAdmin()) redirect("/admin");
  const rows = integrations();
  const pending = outstanding();
  const blockers = rows.filter(r => r.blocking && !r.ready).length + pending.length;
  const liveCount = rows.filter(r => r.ready).length;

  return (
    <main className="setup-page">
      <header className="setup-head">
        <span className="eyebrow">LAUNCH READINESS</span>
        <h1>{blockers === 0 ? "Ready to go live." : `${blockers} thing${blockers === 1 ? "" : "s"} left.`}</h1>
        <p>
          {liveCount} of {rows.length} integrations configured. Use the Integrations dashboard to check provider access.
          <br />Keys go in <code>.env</code>; business details go in <code>src/config/client.ts</code>.
        </p>
      </header>

      <section className="setup-block">
        <h2>Integrations</h2>
        <ul className="setup-list">
          {rows.map(row => (
            <li key={row.name} className={row.ready ? "is-ok" : row.blocking ? "is-blocking" : "is-pending"}>
              <span className="setup-mark">{row.ready ? <Check size={13} strokeWidth={3} /> : <X size={13} strokeWidth={3} />}</span>
              <div>
                <strong>{row.name}{!row.ready && row.blocking && <em> required</em>}</strong>
                <small>{row.detail}</small>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="setup-block">
        <h2>Business details {pending.length > 0 && <span className="pill">{pending.length} outstanding</span>}</h2>
        {pending.length === 0 ? (
          <p className="setup-done"><Check size={14} /> Every field in <code>src/config/client.ts</code> is confirmed.</p>
        ) : (
          <ul className="setup-list">
            {pending.map(field => (
              <li key={field.key} className="is-pending">
                <span className="setup-mark"><AlertTriangle size={12} /></span>
                <div>
                  <strong>{field.key.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase())}</strong>
                  <small>Currently: <code>{String(field.placeholder)}</code></small>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="setup-block">
        <h2>Order of work</h2>
        <ol className="setup-order">
          <li><strong>Start the slow ones today.</strong> Razorpay KYC, WhatsApp API approval and Google Merchant Center each take 3–7 days and do not wait on design.</li>
          <li><strong>Fill <code>src/config/client.ts</code>.</strong> Legal name, GSTIN and jurisdiction are what Razorpay and the policy pages need.</li>
          <li><strong>Connect the database.</strong> <code>npx prisma generate &amp;&amp; npx prisma migrate deploy</code>, then seed the catalogue.</li>
          <li><strong>Add analytics IDs</strong> before the first rupee of ad spend.</li>
          <li><strong>Replace the placeholders.</strong> Product photography in <code>src/data/products.ts</code>, and every review in <code>src/data/reviews.ts</code> — those are samples, not real feedback.</li>
          <li><strong>Run one real order</strong> end to end: pay, check in the admin panel, confirm the email and the tracking link.</li>
        </ol>
      </section>

      <p className="setup-foot">
        <Link href="/admin">← Back to admin</Link> · <Link href="/design-system">Design system</Link>
      </p>
    </main>
  );
}
