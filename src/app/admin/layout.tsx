import {isAdmin} from "@/lib/admin-auth";
import type { Metadata } from 'next';
import AdminNavigation from '@/components/AdminNavigation';
export const metadata: Metadata = {robots:{index:false,follow:false}};
export default async function AdminLayout({children}:{children:React.ReactNode}) {return <AdminNavigation authenticated={await isAdmin()}>{children}</AdminNavigation>}
