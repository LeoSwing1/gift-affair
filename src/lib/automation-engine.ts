import {sendDueReminders} from "@/lib/reminder-engine";
import {getPrisma,type Tx} from "@/lib/prisma";
export async function releaseExpired(){
 const db=getPrisma(); if(!db) throw Error("Database unavailable");
  const where = {status:"PENDING",paymentStatus:"UNPAID",razorpayOrderId:null,paymentInitiatedAt:null,reservationExpiresAt:{lte:new Date()}};
  const candidates = await db.order.findMany({where,select:{id:true},take:100});
  let released=0;
  for (const candidate of candidates) {
    released += await db.$transaction(async (tx:Tx) => {
      const claim=await tx.order.updateMany({where:{...where,id:candidate.id},data:{status:"CANCELLED"}});
      if (!claim.count) return 0;
      const items=await tx.orderItem.findMany({where:{orderId:candidate.id}});
      for (const item of items) await tx.product.update({where:{id:item.productId},data:{stock:{increment:item.quantity}}});
      return 1;
    });
  }
 return released;
}
export async function runEngine(){
 const db=getPrisma(); if(!db) throw Error("Database unavailable");
 const run=await db.automationRun.create({data:{kind:"RESERVATIONS",status:"RUNNING"}});
 try {const released=await releaseExpired(); const reminders=await sendDueReminders(); await db.automationRun.update({where:{id:run.id},data:{status:"SUCCESS",detail:`Released ${released} reservations; reminders sent ${reminders.sent}, failed ${reminders.failed}, disabled ${reminders.disabled}`}}); return {released,reminders};} catch {await db.automationRun.update({where:{id:run.id},data:{status:"FAILED",detail:"Database operation failed; inspect server logs"}}); throw Error("Automation failed");}
}
