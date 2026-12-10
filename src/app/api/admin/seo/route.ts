import {NextResponse} from 'next/server';
import {isAdmin} from '@/lib/admin-auth';
import {getPrisma} from '@/lib/prisma';
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
export async function POST(req:Request){
 if(!await isAdmin())return reply({error:'Unauthorized'},401);
 if(req.headers.get('sec-fetch-site')==='cross-site')return reply({error:'Forbidden'},403);
 const b=await req.json().catch(()=>null);
 if(!b||typeof b.id!=='string'||typeof b.title!=='string'||typeof b.description!=='string'||b.title.length>70||b.description.length>160)return reply({error:'Invalid SEO fields'},400);
 try{const db=getPrisma();await db.product.update({where:{id:b.id},data:{seoTitle:b.title.trim()||null,seoDescription:b.description.trim()||null}});return reply({ok:true});}catch{return reply({error:'Database update failed'},503);}
}
