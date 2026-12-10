import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin-auth';
import { getPrisma } from '@/lib/prisma';
export const dynamic = 'force-dynamic';
const env = (k:string) => process.env[k] || '';
const basic = (a:string,b:string) => 'Basic '+Buffer.from(a+':'+b).toString('base64');
async function probe(url:string, init:RequestInit={}) {
 const r=await fetch(url,{...init,cache:'no-store',signal:AbortSignal.timeout(8000),redirect:'error'});
 if(!r.ok) throw new Error('Provider HTTP '+r.status);
 return 'Provider accepted credentials';
}
export async function GET(){
 if(!await isAdmin()) return NextResponse.json({error:'Unauthorized'},{status:401});
 const rows:{name:string;keys:string[];test?:()=>Promise<string>}[]=[
 {name:'PostgreSQL',keys:['DATABASE_URL'],test:async()=>{const db=getPrisma();if(!db)throw Error('Prisma client unavailable');await db.$queryRaw`SELECT 1`;await db.order.findFirst({select:{reservationExpiresAt:true,paymentInitiatedAt:true}});await db.product.findFirst({select:{metadata:true}});await db.storeTheme.findUnique({where:{id:'storefront'}});return 'Database, theme and lifecycle schema accessible';}},
 {name:'Razorpay',keys:['RAZORPAY_KEY_ID','RAZORPAY_KEY_SECRET'],test:()=>probe('https://api.razorpay.com/v1/orders?count=1',{headers:{Authorization:basic(env('RAZORPAY_KEY_ID'),env('RAZORPAY_KEY_SECRET'))}})},
 {name:'Razorpay webhook',keys:['RAZORPAY_WEBHOOK_SECRET']},
 {name:'Brevo',keys:['BREVO_API_KEY','BREVO_SENDER_EMAIL'],test:()=>probe('https://api.brevo.com/v3/account',{headers:{'api-key':env('BREVO_API_KEY')}})},
 {name:'Shiprocket',keys:['SHIPROCKET_EMAIL','SHIPROCKET_PASSWORD','SHIPROCKET_PICKUP_PINCODE'],test:()=>probe('https://apiv2.shiprocket.in/v1/external/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:env('SHIPROCKET_EMAIL'),password:env('SHIPROCKET_PASSWORD')})})},
 {name:'WhatsApp Business',keys:['WHATSAPP_TOKEN','WHATSAPP_PHONE_ID'],test:()=>probe('https://graph.facebook.com/v21.0/'+encodeURIComponent(env('WHATSAPP_PHONE_ID'))+'?fields=id',{headers:{Authorization:'Bearer '+env('WHATSAPP_TOKEN')}})},
 {name:'Google Analytics',keys:['NEXT_PUBLIC_GA4_ID']},{name:'Meta Pixel',keys:['NEXT_PUBLIC_META_PIXEL_ID']},{name:'Google Tag Manager',keys:['NEXT_PUBLIC_GTM_ID']},{name:'Microsoft Clarity',keys:['NEXT_PUBLIC_CLARITY_ID']},
 /* The browser opens Razorpay with the public key. Without it every other
    Razorpay check can pass and the pay button still does nothing. */
 {name:'Razorpay (browser key)',keys:['NEXT_PUBLIC_RAZORPAY_KEY_ID']},
 /* Green integrations over an empty catalogue is still not a shop. */
 {name:'Live catalogue',keys:['DATABASE_URL'],test:async()=>{const db=getPrisma();if(!db)throw Error('Prisma client unavailable');const live=await db.product.count({where:{active:true}});const draft=await db.product.count({where:{active:false}});if(!live)throw Error(draft?`0 live products (${draft} still drafts — publish them in Products & stock)`:'0 products — run npm run db:seed');const stocked=await db.product.count({where:{active:true,stock:{gt:0}}});return `${live} live product${live===1?'':'s'}, ${stocked} in stock`;}},
 {name:'Automation cron',keys:['CRON_SECRET'],test:async()=>{const v=env('CRON_SECRET');if(v.length<32)throw Error('CRON_SECRET must be at least 32 characters');return 'Secret present and long enough';}}
 ];
 const results=await Promise.all(rows.map(async ({name,keys,test})=>{const missing=keys.filter(k=>!k.split('|').some(alt=>env(alt))).map(k=>k.split('|')[0]);if(missing.length)return {name,keys,missing,status:'Missing configuration',detail:'Set the missing environment variables.'};if(!test)return {name,keys,missing,status:'Configured — unverified',detail:'Verify delivery or event receipt in provider dashboard.'};try{return {name,keys,missing,status:'Connection checked',detail:await test()};}catch(e){const msg=e instanceof Error?e.message:'';return {name,keys,missing,status:'Check failed',detail:name==='PostgreSQL'?'Check database access and apply lifecycle schema upgrade.':/^Provider HTTP \d+$/.test(msg)?msg:(msg && !/fetch|timeout|aborted|ENOTFOUND|ECONNREFUSED|network/i.test(msg) ? msg : 'Provider unavailable or request timed out')};}}));
 return NextResponse.json({results,checkoutEnabled:env('ENABLE_LIVE_CHECKOUT')==='true',checkedAt:new Date().toISOString()},{headers:{'Cache-Control':'no-store'}});
}
