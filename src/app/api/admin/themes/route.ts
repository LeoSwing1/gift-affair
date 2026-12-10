import {NextResponse} from 'next/server';
import {isAdmin} from '@/lib/admin-auth';
import {getPrisma} from '@/lib/prisma';
import {readTheme} from '@/lib/theme-server';
import {findTheme} from '@/lib/themes';
import {revalidatePath} from 'next/cache';
export const dynamic='force-dynamic';
export async function GET(){if(!await isAdmin())return NextResponse.json({error:'Unauthorized'},{status:401});try{return NextResponse.json(await readTheme(),{headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({error:'Theme database unavailable. Run database setup.'},{status:503});}}
export async function POST(req:Request){
 if(!await isAdmin())return NextResponse.json({error:'Unauthorized'},{status:401});
 if(req.headers.get('sec-fetch-site')==='cross-site')return NextResponse.json({error:'Forbidden'},{status:403});
 try{const body=await req.json();const db=getPrisma();if(!db)throw Error();
 const result=await db.$transaction(async(tx:any)=>{const old=await tx.storeTheme.findUnique({where:{id:'storefront'}});const current=old?.active??'signature';const next=body.rollback===true?(old?.previous??'signature'):body.theme;if(!findTheme(next))return null;return tx.storeTheme.upsert({where:{id:'storefront'},create:{id:'storefront',active:next,previous:current},update:{active:next,previous:current,automatic:false}});},{isolationLevel:'Serializable'});
 if(!result)return NextResponse.json({error:'Unknown theme'},{status:400});revalidatePath('/','layout');return NextResponse.json(result);
 }catch{return NextResponse.json({error:'Publish failed. Check database schema or retry concurrent update.'},{status:503});}
}
