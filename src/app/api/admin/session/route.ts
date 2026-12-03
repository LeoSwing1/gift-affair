import { NextRequest, NextResponse } from "next/server";
import { createAdminSession, adminCookieName, isAdmin } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const { password } = await request.json().catch(() => ({}));
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured || typeof password !== "string" || password.length === 0 || password !== configured) return NextResponse.json({ error: "Invalid admin credentials" }, { status: 401 });
  let token: string;
  try { token = createAdminSession(); } catch { return NextResponse.json({ error: "Admin session secret is not configured" }, { status: 503 }); }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieName, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
  return response;
}
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieName, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
export async function GET() {
  return NextResponse.json({ authenticated: await isAdmin() });
}
