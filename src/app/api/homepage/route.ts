import {NextResponse} from 'next/server';
import {getPrisma} from '@/lib/prisma';
export const dynamic='force-dynamic';
export async function GET(){try{return NextResponse.json({blocks:await getPrisma().homepageBlock.findMany({where:{published:true},orderBy:[{position:'asc'},{id:'asc'}],take:30})},{headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({error:'Content unavailable'},{status:503});}}
