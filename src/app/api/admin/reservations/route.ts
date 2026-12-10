import {NextResponse} from "next/server";
import {isAdmin} from "@/lib/admin-auth";
import {releaseExpired} from "@/lib/automation-engine";
export async function POST(){if(!await isAdmin())return NextResponse.json({error:"Unauthorized"},{status:401});try{return NextResponse.json({released:await releaseExpired()});}catch{return NextResponse.json({error:"Reservation cleanup failed. Check database schema."},{status:503});}}
