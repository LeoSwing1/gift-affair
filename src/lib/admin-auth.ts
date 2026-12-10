import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "tga_admin_session";
/* NODE_ENV can be set by an env file, a host or a build step, so it is not a
   safe gate for credentials. The built-in login now needs an explicit
   opt-in, which no deployment sets by accident. */
const devLoginAllowed = process.env.ALLOW_DEV_ADMIN_LOGIN === "true";

/* Local defaults so the panel works the moment you run it. They apply in
   development only — in production the env vars must be set, otherwise
   anyone holding a copy of this repository could sign in. */
const DEV_EMAIL = "admin@giftaffair.in";
const DEV_PASSWORD = "vsm@123";
const DEV_SECRET = "gift-affairs-local-development-session-secret";

export function adminEmail() {
  return (process.env.ADMIN_EMAIL || (devLoginAllowed ? DEV_EMAIL : "")).trim().toLowerCase();
}

function adminPassword() {
  return process.env.ADMIN_PASSWORD || (devLoginAllowed ? DEV_PASSWORD : "");
}

function sessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET || (devLoginAllowed ? DEV_SECRET : "");
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters");
  }
  return secret;
}

/** Constant-time compare that does not leak length through early return. */
function sameSecret(a: string, b: string) {
  const left = createHmac("sha256", "cmp").update(a).digest();
  const right = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(left, right);
}

export type AdminCheck = { ok: true } | { ok: false; reason: "unconfigured" | "invalid" };

export function verifyAdminCredentials(email: unknown, password: unknown): AdminCheck {
  const wantEmail = adminEmail();
  const wantPassword = adminPassword();

  // a deployment with no credentials set must refuse everyone, not let everyone in
  if (!wantEmail || !wantPassword) return { ok: false, reason: "unconfigured" };
  if (typeof email !== "string" || typeof password !== "string") return { ok: false, reason: "invalid" };

  const emailOk = sameSecret(email.trim().toLowerCase(), wantEmail);
  const passwordOk = sameSecret(password, wantPassword);
  return emailOk && passwordOk ? { ok: true } : { ok: false, reason: "invalid" };
}

function signature(payload: string) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("hex");
}

export function createAdminSession() {
  const payload = `${Date.now()}`;
  return `${payload}.${signature(payload)}`;
}

export async function isAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [payload, supplied] = value.split(".");
  if (!payload || !supplied) return false;
  const issued = Number(payload);
  if (!Number.isFinite(issued) || issued > Date.now() || Date.now() - issued > 12 * 60 * 60 * 1000) return false;
  try {
    return sameSecret(supplied, signature(payload));
  } catch {
    return false;
  }
}

export const adminCookieName = COOKIE;
