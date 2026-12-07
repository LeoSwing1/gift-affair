import { NextRequest, NextResponse } from "next/server";
import { createAdminSession, adminCookieName, isAdmin, verifyAdminCredentials } from "@/lib/admin-auth";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/"
};

export async function POST(request: NextRequest) {
  const { email, password } = await request.json().catch(() => ({}));

  const check = verifyAdminCredentials(email, password);
  if (!check.ok) {
    return check.reason === "unconfigured"
      ? NextResponse.json({ error: "Admin sign-in is not configured on this deployment. Set ADMIN_EMAIL and ADMIN_PASSWORD." }, { status: 503 })
      : NextResponse.json({ error: "That email and password don't match." }, { status: 401 });
  }

  let token: string;
  try {
    token = createAdminSession();
  } catch {
    return NextResponse.json({ error: "ADMIN_SESSION_SECRET is missing or too short (32+ characters)." }, { status: 503 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieName, token, { ...cookieOptions, maxAge: 60 * 60 * 12 });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieName, "", { ...cookieOptions, maxAge: 0 });
  return response;
}

export async function GET() {
  return NextResponse.json({ authenticated: await isAdmin() });
}
