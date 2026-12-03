import { NextResponse } from "next/server";
import { getPrisma, type Row } from "@/lib/prisma";
import { products as fallback } from "@/data/products";
export const dynamic = "force-dynamic";
export async function GET() {
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "unavailable", error: "Database is not configured yet.", products: [], orders: [] }, { status: 503 });
  try {
    const products = await prisma.product.findMany({ where: { active: true, stock: { gt: 0 } }, include: { images: { orderBy: { position: "asc" } } }, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ source: "database", products: products.map((p: Row) => ({ slug: p.slug, name: p.name, category: p.category, price: p.pricePaise / 100, compareAt: p.comparePaise ? p.comparePaise / 100 : undefined, description: p.description, images: p.images.map((i: Row) => i.url), details: [], occasions: [], customizable: false, weight: "Gift-ready", stock: p.stock })) });
  } catch {
    if (process.env.NODE_ENV === "production") return NextResponse.json({ source: "unavailable", products: [] }, { status: 503 });
    return NextResponse.json({ source: "demo-fallback", products: fallback.map(p => ({ ...p, stock: null })) });
  }
}
