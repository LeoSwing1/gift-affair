import {NextResponse} from 'next/server';
import {runEngine} from '@/lib/automation-engine';
import {timingSafeEqual} from 'node:crypto';
export const dynamic='force-dynamic';
export async function GET(req:Request){const secret=process.env.CRON_SECRET;const actual=Buffer.from(req.headers.get('authorization')||'');const expected=Buffer.from(`Bearer ${secret}`);if(!secret||secret.length<32||actual.length!==expected.length||!timingSafeEqual(actual,expected))return NextResponse.json({error:'Unauthorized'},{status:401});try{return NextResponse.json(await runEngine());}catch{return NextResponse.json({error:'Automation failed'},{status:503});}}
