import {isAdmin} from '@/lib/admin-auth';
import {getPrisma} from '@/lib/prisma';
import {redirect} from 'next/navigation';
import SeoEditor from './SeoEditor';
export const dynamic='force-dynamic';
export default async function Page(){if(!await isAdmin())redirect('/admin');let rows;try{rows=await getPrisma().product.findMany({where:{active:true},orderBy:{name:'asc'},take:200,select:{id:true,name:true,slug:true,description:true,seoTitle:true,seoDescription:true,images:{select:{alt:true}}}});}catch{return <main className="admin-module"><h1>SEO Studio</h1><p>Database unavailable. Run db:setup and db:check.</p></main>;}return <main className="admin-module"><h1>SEO Studio</h1><p>Manage live product metadata. Blank overrides use the existing product content. Showing up to 200 active products.</p><p><a href="/sitemap.xml" target="_blank" rel="noopener">Live sitemap ↗</a> · <a href="/robots.txt" target="_blank" rel="noopener">Robots file ↗</a></p><div className="v8-grid">{rows.map((p:any)=><SeoEditor key={p.id} product={p}/>)}</div></main>}
