import { NextResponse } from "next/server";
import { getPrisma, type Row } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export async function GET() {
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "unavailable", error: "Database is not configured yet.", products: [], orders: [] }, { status: 503 });
  try {
    const products = await prisma.product.findMany({ where: { active: true }, select: { slug: true, name: true, category: true, pricePaise: true, comparePaise: true, description: true, metadata: true, stock: true, images: { select: { url: true }, orderBy: { position: "asc" } } }, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ source: "database", products: products.map((p: Row) => ({ slug: p.slug, name: p.name, category: p.category, price: p.pricePaise / 100, compareAt: p.comparePaise ? p.comparePaise / 100 : undefined, description: p.description, images: p.images.map((i: Row) => i.url), details: p.metadata?.details ?? [], occasions: p.metadata?.occasions ?? [], recipients: p.metadata?.recipients ?? [], tags: p.metadata?.tags ?? [], vibes: p.metadata?.vibes ?? [], personalisation: p.metadata?.personalisation ?? [], dispatchDays: p.metadata?.dispatchDays ?? 2, rating: 0, reviewCount: 0, badge: p.metadata?.badge, customizable: p.metadata?.customizable ?? false, weight: p.metadata?.weight ?? "Gift-ready", stock: p.stock })) });
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "UNKNOWN";
    console.error("[catalog] Database query failed:", code);
    return NextResponse.json({ source: "unavailable", error: "Live catalogue unavailable. Check database setup.", products: [] }, { status: 503 });
  }
}
