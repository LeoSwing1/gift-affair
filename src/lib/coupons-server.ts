import { getPrisma, type Row } from "@/lib/prisma";
import { COUPONS, type Coupon } from "@/lib/site";

/**
 * Server-side coupon list. The checkout must never price a code off whatever
 * the browser sent — it validates against this.
 */
export async function liveCoupons(): Promise<Coupon[]> {
  const prisma = getPrisma();
  if (!prisma) return COUPONS;
  try {
    const rows: Row[] = await prisma.coupon.findMany({
      where: { active: true },
      orderBy: { position: "asc" }
    });
    if (!rows.length) return COUPONS;
    return rows.map(r => ({
      code: r.code, label: r.label, type: r.type, value: r.value, minCart: r.minCart
    })) as Coupon[];
  } catch {
    return COUPONS;
  }
}
