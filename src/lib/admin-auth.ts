import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "tga_admin_session";
function signature(payload: string) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters");
  return createHmac("sha256", secret).update(payload).digest("hex");
}
export function createAdminSession() {
  const payload = `${Date.now()}`;
  return `${payload}.${signature(payload)}`;
}
export async function isAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [payload, supplied] = value.split(".");
  if (!payload || !supplied || Date.now() - Number(payload) > 12 * 60 * 60 * 1000 || Number(payload) > Date.now()) return false;
  try {
    const expected = signature(payload);
    return supplied.length === expected.length && timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
  } catch { return false; }
}
export const adminCookieName = COOKIE;
