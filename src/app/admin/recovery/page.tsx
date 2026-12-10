import {isAdmin} from '@/lib/admin-auth';
import {redirect} from 'next/navigation';
import RetentionPanel from '@/components/RetentionPanel';
export default async function Page(){if(!await isAdmin())redirect('/admin');return <RetentionPanel mode="recovery"/>}
