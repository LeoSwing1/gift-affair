import { NextRequest, NextResponse } from "next/server";
import { sendBrevoEmail } from "@/lib/brevo";
import { getPrisma } from "@/lib/prisma";
import { randomUUID } from "node:crypto";
import { BRAND } from "@/lib/site";

export const dynamic = "force-dynamic";

/** Simple in-memory throttle. Swap for a shared store if you run several instances. */
const hits = new Map<string, { count: number; reset: number }>();
const LIMIT = 12;
const WINDOW = 60 * 60 * 1000;

function throttled(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.reset) { hits.set(ip, { count: 1, reset: now + WINDOW }); return false; }
  entry.count += 1;
  return entry.count > LIMIT;
}

const clean = (value: unknown, max = 300) =>
  typeof value === "string" ? value.replace(/[\r\n]+/g, " ").trim().slice(0, max) : "";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (throttled(ip)) {
    return NextResponse.json({ error: "Too many messages from this connection. Try again later." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  /* honeypot — real people never fill this */
  if (clean(body.company_website)) return NextResponse.json({ ok: true });

  const kind = body.kind === "corporate" ? "corporate" : "contact";
  const name = clean(body.name, 100);
  const email = clean(body.email, 254);
  const phone = clean(body.phone, 15);
  const message = clean(body.message, 1500);

  if (!name) return NextResponse.json({ error: "Please tell us your name." }, { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (phone && !/^[0-9+\s-]{7,15}$/.test(phone)) return NextResponse.json({ error: "Please check the phone number." }, { status: 400 });

  const extra: Record<string, string> = {};
  if (kind === "corporate") {
    extra["Company"] = clean(body.companyName, 140);
    extra["Quantity"] = clean(body.quantity, 40);
    extra["Budget per gift"] = clean(body.budget, 40);
    extra["Needed by"] = clean(body.neededBy, 40);
    extra["Logo branding"] = body.branding ? "Yes" : "No";
    extra["Multiple addresses"] = body.multiAddress ? "Yes" : "No";
  } else {
    extra["Subject"] = clean(body.subject, 120);
    extra["Order number"] = clean(body.orderNumber, 40);
  }

  const reference = `${kind === "corporate" ? "GA-CORP" : "GA-MSG"}-${randomUUID().slice(0,12).toUpperCase()}`;

  if (kind === "corporate") {
    try { const db = getPrisma(); if (!db) throw Error(); await db.corporateLead.create({data:{reference,name,email,phone,message,details:extra}}); } catch { return NextResponse.json({error:"Unable to save enquiry. Please try again."},{status:503}); }
  }
  const rows = Object.entries(extra)
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 10px;color:#7a6a86">${escapeHtml(k)}</td><td style="padding:6px 10px"><strong>${escapeHtml(v)}</strong></td></tr>`)
    .join("");

  const html = `<div style="font-family:Arial,sans-serif;color:#1d0b2b;max-width:620px;margin:auto;padding:26px">
    <p style="letter-spacing:3px;color:#ff0f6b;font-size:11px">${escapeHtml(BRAND.name.toUpperCase())} · ${kind === "corporate" ? "CORPORATE ENQUIRY" : "WEBSITE MESSAGE"}</p>
    <h1 style="font-family:Georgia,serif;font-weight:normal">${escapeHtml(name)}</h1>
    <p>Reference <strong>${reference}</strong></p>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <tr><td style="padding:6px 10px;color:#7a6a86">Email</td><td style="padding:6px 10px"><strong>${escapeHtml(email)}</strong></td></tr>
      ${phone ? `<tr><td style="padding:6px 10px;color:#7a6a86">Phone</td><td style="padding:6px 10px"><strong>${escapeHtml(phone)}</strong></td></tr>` : ""}
      ${rows}
    </table>
    <p style="margin-top:18px;white-space:pre-wrap">${escapeHtml(message)}</p>
    <p style="color:#7a6a86;font-size:12px">Reply to this email to answer ${escapeHtml(name)} directly.</p>
  </div>`;

  const mail = await sendBrevoEmail({
    to: BRAND.ordersEmail,
    name: BRAND.name,
    subject: `${kind === "corporate" ? "Corporate enquiry" : "Website message"} — ${name} (${reference})`,
    htmlContent: html,
    replyTo: { email, name }
  }).catch(()=>({sent:false}));

  return NextResponse.json({
    ok: kind === "corporate" || mail.sent,
    reference,
    delivered: mail.sent,
    note: mail.sent ? null : kind === "corporate" ? "Enquiry saved; email notification unavailable." : "Email unavailable; please contact us directly."
  }, { status: 201 });
}
