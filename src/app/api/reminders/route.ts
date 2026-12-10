import {NextResponse} from 'next/server';
import {getPrisma} from '@/lib/prisma';
// Public submissions are disabled until a verified-email enrollment flow is installed.
export async function POST(){return NextResponse.json({error:'Reminder enrollment is not yet available'}, {status:503});}
