import { NextRequest, NextResponse } from "next/server";
import { getPrisma, type Row } from "@/lib/prisma";
import { COUPONS } from "@/lib/site";
import { isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const TYPES = ["percent", "flat", "shipping"];

/** Public: the codes that are live right now. Falls back to the bundled set. */
export async function GET() {
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "defaults", coupons: process.env.NODE_ENV === "production" ? [] : COUPONS });
  try {
    const rows: Row[] = await prisma.coupon.findMany({
      where: { active: true },
      orderBy: { position: "asc" }
    });
    return NextResponse.json({
      source: "database",
      coupons: rows.map(r => ({
        code: r.code, label: r.label, type: r.type, value: r.value, minCart: r.minCart
      }))
    });
  } catch {
    return NextResponse.json({ source: "defaults", coupons: process.env.NODE_ENV === "production" ? [] : COUPONS });
  }
}

/** Admin: replace the published set, in the order given. */
export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database is not configured yet" }, { status: 503 });

  const body = await request.json().catch(() => null);
  const incoming = Array.isArray(body?.coupons) ? body.coupons : null;
  if (!incoming) return NextResponse.json({ error: "Send a coupons array" }, { status: 400 });

  const seen = new Set<string>();
  const clean = incoming.slice(0, 40).map((c: Row, i: number) => {
    const code = String(c.code ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 24);
    const type = TYPES.includes(String(c.type)) ? String(c.type) : "percent";
    const value = Math.max(0, Math.round(Number(c.value) || 0));
    return {
      code,
      label: String(c.label ?? "").trim().slice(0, 120) || code,
      type,
      // a percentage over 100 would hand money back, so cap it
      value: type === "percent" ? Math.min(100, value) : type === "shipping" ? 0 : value,
      minCart: Math.max(0, Math.round(Number(c.minCart) || 0)),
      active: c.active !== false,
      position: i
    };
  }).filter((c: Row) => {
    if (!c.code || seen.has(c.code)) return false;
    seen.add(c.code);
    return true;
  });

  await prisma.$transaction(async (tx: any) => {
    await tx.coupon.deleteMany({});
    if (clean.length) await tx.coupon.createMany({ data: clean });
  });

  return NextResponse.json({ ok: true, count: clean.length });
}
