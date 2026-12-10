import {redirect} from 'next/navigation';
import {isAdmin} from '@/lib/admin-auth';
import {getPrisma,type Row} from '@/lib/prisma';
export const dynamic='force-dynamic';
import LeadStatus from './LeadStatus';
export default async function Page(){if(!await isAdmin())redirect('/admin');let rows:Row[]=[];let error=false;try{const db=getPrisma();if(!db)throw Error();rows=await db.corporateLead.findMany({orderBy:{createdAt:'desc'},take:100});}catch{error=true;}return <main className="admin-module"><section className="admin-content"><header className="admin-top"><h1>Corporate gifting</h1></header>{error?<p role="alert">Could not load enquiries.</p>:<div className="admin-orders">{rows.map(r=><article className="admin-order" key={r.id}><h2>{r.name} · {r.reference}</h2><p>{r.email} · {r.phone}</p><p>{r.message}</p><p>{Object.entries(r.details??{}).map(([k,v])=>`${k}: ${v}`).join(' · ')}</p><LeadStatus id={r.id} initial={r.status}/></article>)}{!rows.length&&<p>No enquiries yet.</p>}</div>}</section></main>}
