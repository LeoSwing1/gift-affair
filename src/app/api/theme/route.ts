import {NextResponse} from 'next/server';
import {readTheme} from '@/lib/theme-server';
export const dynamic='force-dynamic';
export async function GET(){try{return NextResponse.json(await readTheme(),{headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({error:'Theme unavailable'},{status:503});}}
