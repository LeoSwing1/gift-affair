import {redirect} from 'next/navigation';
import {isAdmin} from '@/lib/admin-auth';
import {getPrisma,type Row} from '@/lib/prisma';
export const dynamic='force-dynamic';
export default async function Page(){if(!await isAdmin())redirect('/admin');return <main className="admin-module"><section className="admin-content"><header className="admin-top"><h1>Settings</h1></header><div className="admin-tools"><a href="/admin/integrations">Integrations</a><a href="/admin/setup">Launch checklist</a><a href="/admin/seo">SEO</a></div><details><summary>Optional advanced tools</summary><div className="admin-tools">{[['Campaigns','/admin/automation#campaigns'],['Email history','/admin/email'],['Automation','/admin/engine'],['Reminders','/admin/builder'],['Recovery','/admin/recovery'],['Segments','/admin/segments'],['Loyalty','/admin/loyalty']].map(([name,url])=><a key={url} href={url}>{name}</a>)}</div></details></section></main>}
