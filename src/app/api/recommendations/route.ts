import {NextResponse} from 'next/server';
import {GET as catalogue} from '../catalog/route';
import {rankGifts} from '@/lib/commerce-intelligence';
export const dynamic='force-dynamic';
export async function GET(req:Request){const q=new URL(req.url).searchParams;const budget=Number(q.get('budget')??100000);if(!Number.isFinite(budget)||budget<0)return NextResponse.json({error:'Invalid budget'},{status:400});const r=await catalogue();if(!r.ok)return r;const d=await r.json();return NextResponse.json({products:rankGifts(d.products,q.get('occasion')??'',budget).slice(0,12)},{headers:{'Cache-Control':'no-store'}});}
