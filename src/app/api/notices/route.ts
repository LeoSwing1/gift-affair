import { NextRequest, NextResponse } from "next/server";
import { getPrisma, type Row } from "@/lib/prisma";
import { DEFAULT_NOTICES } from "@/lib/site";
import { isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/** Public: what the rotating bar should show right now. */
export async function GET(request: NextRequest) {
  const editor = request.nextUrl.searchParams.get("editor") === "1";
  if (editor && !(await isAdmin())) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const prisma = getPrisma();
  const defaults = () => NextResponse.json({ source: "defaults", notices: DEFAULT_NOTICES });
  if (!prisma) return editor ? NextResponse.json({ error: "Database unavailable" }, { status: 503 }) : defaults();
  try {
    const rows: Row[] = await prisma.notice.findMany({ orderBy: { position: "asc" } });
    if (!rows.length) return defaults();
    return NextResponse.json({ source: "database", notices: rows.filter(r => editor || r.active).map(r => ({ id: r.id, text: r.text, href: r.href, tone: r.tone, active: r.active })) });
  } catch (error) {
    console.error("Notice read failed", error instanceof Error ? error.name : "Unknown error");
    return editor ? NextResponse.json({ error: "Could not load saved notices" }, { status: 503 }) : NextResponse.json({ error: "Notice feed unavailable" }, { status: 503 });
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
    href: typeof n.href === "string" && /^\/(?![\/\\])/.test(n.href) ? n.href.slice(0, 200) : null,
    tone: n.tone ? String(n.tone).slice(0, 20) : null,
    active: n.active !== false,
    position: i
  })).filter((n: Row) => n.text);

  if (!clean.length) return NextResponse.json({ error: "Keep at least one notice. Uncheck Visible to hide the bar." }, { status: 400 });
  await prisma.$transaction(async (tx: any) => {
    await tx.notice.deleteMany({});
    if (clean.length) await tx.notice.createMany({ data: clean });
  });

  return NextResponse.json({ ok: true, count: clean.length });
}
