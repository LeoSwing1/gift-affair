'use client';
import {usePublicFeed} from '@/lib/public-feed';
export default function LiveHomepageBlocks(){const data=usePublicFeed<{blocks:{id:string;imageUrl:string|null;headline:string;body:string}[]}>('/api/homepage');const blocks=data?.blocks??[];return <>{blocks.map(b=><section key={b.id} className="section" style={{textAlign:'center'}}>{b.imageUrl&&<img src={b.imageUrl} alt={b.headline} loading="lazy" referrerPolicy="no-referrer" style={{width:'100%',maxHeight:420,objectFit:'cover'}}/>}<h2>{b.headline}</h2><p style={{whiteSpace:'pre-wrap'}}>{b.body}</p></section>)}</>}
