import {NextResponse} from 'next/server';
import {currentCampaign} from '@/lib/commerce-intelligence';
export const dynamic='force-dynamic';
export async function GET(){try{return NextResponse.json({campaign:await currentCampaign()},{headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({error:'Campaign database unavailable'},{status:503});}}
