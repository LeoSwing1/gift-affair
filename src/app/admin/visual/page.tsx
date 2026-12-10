import {isAdmin} from '@/lib/admin-auth';
import {redirect} from 'next/navigation';
import VisualBlockEditor from '@/components/VisualBlockEditor';
export default async function Page(){if(!await isAdmin())redirect('/admin');return <VisualBlockEditor/>}
