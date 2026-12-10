import {redirect,notFound} from 'next/navigation';
import {isAdmin} from '@/lib/admin-auth';
import {getPrisma,type Row} from '@/lib/prisma';
import PrintBill from '../../bill/[id]/print';
export const dynamic='force-dynamic';
export default async function Packing({params}:{params:Promise<{id:string}>}){if(!await isAdmin())redirect('/admin');const db=getPrisma();if(!db)return <p>Database unavailable</p>;const o=await db.order.findUnique({where:{id:(await params).id},include:{items:true}});if(!o||o.paymentStatus!=='PAID')notFound();const a=o.recipientJson||{...o.addressJson,name:o.customerName};return <main className="order-bill" style={{padding:32,background:'white',color:'black'}}><PrintBill/><h1>Gift Affairs — Packing slip</h1><p>{o.orderNumber}</p><p>{a.name} · {a.line1} {a.line2} · {a.city}, {a.state} {a.pincode}</p>{o.items.map((i:Row)=><p key={i.id}>{i.quantity} × {i.productName} {i.giftWrap?'· Gift wrap':''} {i.giftNote}</p>)}<p>{o.giftMessage}</p><p>Prices intentionally omitted.</p></main>}
