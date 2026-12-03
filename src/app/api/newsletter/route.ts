import { NextRequest, NextResponse } from "next/server";
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!/^\S+@\S+\.\S+$/.test(email) || body?.consent !== true) return NextResponse.json({ error: "Enter a valid email and confirm that you want to receive updates." }, { status: 400 });
  const key = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!key || !Number.isInteger(listId) || listId < 1) return NextResponse.json({ error: "Newsletter sign-up is not configured yet. Please try again later." }, { status: 503 });
  const response = await fetch("https://api.brevo.com/v3/contacts", { method: "POST", headers: { "api-key": key, "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({ email, listIds: [listId], updateEnabled: true, emailBlacklisted: false }), cache: "no-store" });
  if (!response.ok && response.status !== 204) return NextResponse.json({ error: "We could not add your email right now. Please try again." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
