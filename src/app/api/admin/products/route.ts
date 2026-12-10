import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { getPrisma, type Row } from "@/lib/prisma";

export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "unavailable", error: "Database is not configured yet.", products: [], orders: [] }, { status: 503 });
  const products = await prisma.product.findMany({ include: { images: { orderBy: { position: "asc" } }, variants: true }, orderBy: { updatedAt: "desc" } });
  return NextResponse.json({ products });
}
export async function POST(request: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "unavailable", error: "Database is not configured yet.", products: [], orders: [] }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.name !== "string" || typeof body.slug !== "string" || typeof body.description !== "string" || typeof body.category !== "string" || !Number.isInteger(body.pricePaise) || body.pricePaise < 0 || !Number.isInteger(body.stock) || body.stock < 0) return NextResponse.json({ error: "Provide name, slug, description, category, non-negative pricePaise and stock" }, { status: 400 });
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.slug)) return NextResponse.json({error:"Invalid slug"},{status:400});
  try {
    const product = await prisma.product.create({ data: { name: body.name.trim(), slug: body.slug.trim().toLowerCase(), description: body.description, category: body.category, pricePaise: body.pricePaise, comparePaise: Number.isInteger(body.comparePaise) ? body.comparePaise : null, sku: body.sku || null, stock: body.stock, active: body.active !== false, images: { create: Array.isArray(body.images) ? body.images.filter((url: unknown) => typeof url === "string" && url.startsWith("https://")).map((url: string, position: number) => ({ url, position })) : [] } } });
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: "Could not create product. Check that the slug and SKU are unique." }, { status: 409 }); }
}
export async function PATCH(request: NextRequest) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ source: "unavailable", error: "Database is not configured yet.", products: [], orders: [] }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "Product id is required" }, { status: 400 });
  const data: Record<string, unknown> = {};
  for (const key of ["name", "slug", "description", "category", "sku", "active"]) if (body[key] !== undefined) data[key] = body[key];
  for (const key of ["pricePaise", "comparePaise", "stock"]) if (body[key] !== undefined) {
    if (body[key] !== null && (!Number.isInteger(body[key]) || body[key] < 0)) return NextResponse.json({ error: `${key} must be a non-negative integer` }, { status: 400 });
    data[key] = body[key];
  }
  if (body.metadata !== undefined) {
    const m = body.metadata;
    if (!m || typeof m !== "object" || Array.isArray(m)) return NextResponse.json({error:"Invalid metadata"},{status:400});
    const clean: Record<string,unknown> = {};
    for (const k of ["details","occasions","recipients","tags","vibes","personalisation"]) {
      if (!Array.isArray(m[k]) || m[k].length > 50 || m[k].some((v:unknown)=>typeof v!=="string" || v.length>500)) return NextResponse.json({error:`Invalid ${k}`},{status:400});
      clean[k]=m[k];
    }
    if (m.personalisation.some((v:string)=>!["none","name","photo","message"].includes(v)) || typeof m.customizable!=="boolean" || typeof m.weight!=="string" || m.weight.length>100 || !Number.isInteger(m.dispatchDays) || m.dispatchDays<0 || m.dispatchDays>90) return NextResponse.json({error:"Invalid product options"},{status:400});
    data.metadata={...clean,customizable:m.customizable,weight:m.weight,dispatchDays:m.dispatchDays};
  }
  try {
    const product = await prisma.product.update({ where: { id: body.id }, data });
    return NextResponse.json({ product });
  } catch { return NextResponse.json({ error: "Product not found or update conflicts with a unique field" }, { status: 404 }); }
}
