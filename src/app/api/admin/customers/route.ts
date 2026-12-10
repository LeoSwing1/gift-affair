import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { getPrisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({error:"Unauthorized"},{status:401});
  const db = getPrisma();
  if (!db) return NextResponse.json({error:"Database unavailable"},{status:503});
  const customers = await db.order.groupBy({by:["email"],_count:{_all:true},_sum:{totalPaise:true},_max:{createdAt:true},where:{paymentStatus:"PAID"},orderBy:{_max:{createdAt:"desc"}},take:200});
  return NextResponse.json({customers},{headers:{"Cache-Control":"private, no-store"}});
}
