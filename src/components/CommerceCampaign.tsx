'use client';
import {usePublicFeed} from '@/lib/public-feed';
export default function CommerceCampaign(){const data=usePublicFeed<{campaign:{headline:string;message:string;imageUrl:string|null}|null}>('/api/campaign');const c=data?.campaign;return c?<section className="section" style={{textAlign:'center'}}>{c.imageUrl&&<img src={c.imageUrl} alt="" style={{width:'100%',maxHeight:360,objectFit:'cover'}}/>}<h2>{c.headline}</h2><p>{c.message}</p><a className="button button-dark" href="/shop">Explore gifts</a></section>:null;}
