import { NextRequest, NextResponse } from "next/server";
import { getPrisma, type Row } from "@/lib/prisma";
import { DEFAULT_NOTICES } from "@/lib/site";
import { isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/** Public: what the rotating bar should show right now. */
export async function GET() {
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "defaults", notices: DEFAULT_NOTICES });
  try {
    const rows: Row[] = await prisma.notice.findMany({
      where: { active: true },
      orderBy: { position: "asc" }
    });
    if (!rows.length) return NextResponse.json({ source: "defaults", notices: DEFAULT_NOTICES });
    return NextResponse.json({
      source: "database",
      notices: rows.map(r => ({ id: r.id, text: r.text, href: r.href, tone: r.tone }))
    });
  } catch {
    return NextResponse.json({ source: "defaults", notices: DEFAULT_NOTICES });
  }
}

/** Admin: replace the published set. Guarded by the admin session cookie. */
export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: "Database is not configured yet" }, { status: 503 });

  const body = await request.json().catch(() => null);
  const incoming = Array.isArray(body?.notices) ? body.notices : null;
  if (!incoming) return NextResponse.json({ error: "Send a notices array" }, { status: 400 });

  const clean = incoming.slice(0, 8).map((n: Row, i: number) => ({
    text: String(n.text ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 160),
    href: n.href ? String(n.href).slice(0, 200) : null,
    tone: n.tone ? String(n.tone).slice(0, 20) : null,
    active: n.active !== false,
    position: i
  })).filter((n: Row) => n.text);

  await prisma.notice.deleteMany({});
  if (clean.length) await prisma.notice.createMany({ data: clean });

  return NextResponse.json({ ok: true, count: clean.length });
}
