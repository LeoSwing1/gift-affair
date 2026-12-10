import {NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {isAdmin} from '@/lib/admin-auth';
import {getPrisma} from '@/lib/prisma';
export const runtime='nodejs';
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status});
export async function POST(req:Request){
 if(!await isAdmin())return reply({error:'Unauthorized'},401);
 if(req.headers.get('sec-fetch-site')==='cross-site')return reply({error:'Forbidden'},403);
 const base=process.env.SUPABASE_URL?.replace(/\/$/,'');const key=process.env.SUPABASE_SERVICE_ROLE_KEY;const bucket=process.env.SUPABASE_MEDIA_BUCKET||'gift-media';
 if(!base||!key||!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)||! /^[a-zA-Z0-9_-]+$/.test(bucket))return reply({error:'Configure Supabase Storage first'},503);
 if(Number(req.headers.get('content-length'))>4_300_000)return reply({error:'Upload too large'},413);
 const f=await req.formData().catch(()=>null);const file=f?.get('file');const alt=f?.get('alt');const season=f?.get('season');
 if(!(file instanceof File)||file.size<12||file.size>4_000_000||typeof alt!=='string'||!alt.trim()||alt.length>200||typeof season!=='string'||season.length>80)return reply({error:'Invalid file or metadata (4 MB maximum)'},400);
 const bytes=new Uint8Array(await file.arrayBuffer());const sig=Buffer.from(bytes.subarray(0,12));
 const ext=sig.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'png':sig[0]===255&&sig[1]===216&&sig[2]===255?'jpg':sig.toString('ascii',0,4)==='RIFF'&&sig.toString('ascii',8,12)==='WEBP'?'webp':null;
 if(!ext)return reply({error:'Only JPEG, PNG and WebP accepted'},400);
 const db=getPrisma();if(!db)return reply({error:'Database unavailable'},503);
 const path=`${randomUUID()}.${ext}`;const endpoint=`${base}/storage/v1/object/${bucket}/${path}`;const headers={Authorization:`Bearer ${key}`,apikey:key};
 try{const r=await fetch(endpoint,{method:'POST',headers:{...headers,'Content-Type':ext==='jpg'?'image/jpeg':`image/${ext}`,'x-upsert':'false'},body:bytes,signal:AbortSignal.timeout(15000)});if(!r.ok)return reply({error:'Storage upload failed; verify bucket and credentials'},502);
 try{return reply(await db.mediaAsset.create({data:{url:`${base}/storage/v1/object/public/${bucket}/${path}`,alt:alt.trim(),season}}));}catch{await fetch(endpoint,{method:'DELETE',headers,signal:AbortSignal.timeout(10000)}).catch(()=>null);return reply({error:'Media registration failed; check storage for orphaned upload'},503);}
 }catch{return reply({error:'Storage request failed'},502);}
}
