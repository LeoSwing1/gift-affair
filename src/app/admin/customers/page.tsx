import {isAdmin} from '@/lib/admin-auth';
import {getPrisma} from '@/lib/prisma';
import {redirect} from 'next/navigation';
import CustomerTable from './CustomerTable';
export const dynamic='force-dynamic';
export default async function Page(){
 if(!await isAdmin())redirect('/admin');
 let rows=[];let failed=false;
 try{const db=getPrisma();if(!db)throw Error('Database unavailable');const records=await db.order.groupBy({by:['email'],where:{paymentStatus:'PAID'},_count:{_all:true},_sum:{totalPaise:true},_max:{createdAt:true},orderBy:{_sum:{totalPaise:'desc'}},take:200});rows=records.map((r:any)=>({email:r.email,count:r._count._all,value:r._sum.totalPaise??0,last:r._max.createdAt?.toISOString()??null}));}catch{failed=true;}
 return <main className="admin-module"><section className="admin-content"><header className="admin-top"><div><span className="eyebrow">STORE OPERATIONS</span><h1>Customers</h1><p>View customers and their paid purchase history.</p></div></header>{failed?<p role="alert" className="admin-error">Customer records could not be loaded. Refresh the page or check the database connection.</p>:<CustomerTable rows={rows}/>}</section></main>;
}
