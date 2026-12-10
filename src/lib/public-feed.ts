'use client';
import {useEffect,useState} from 'react';
type Entry={data?:unknown;at:number;retry:number;failures:number;pending?:Promise<unknown>};
const entries=new Map<string,Entry>();
export function publicFeed<T>(url:string,ttl=15000):Promise<T>{
 let e=entries.get(url);if(!e){e={at:0,retry:0,failures:0};entries.set(url,e);}
 const entry=e;
 if(entry.pending)return entry.pending as Promise<T>;
 if(entry.at && Date.now()-entry.at<ttl)return Promise.resolve(entry.data as T);
 if(Date.now()<entry.retry)return Promise.reject(new Error('Feed temporarily unavailable'));
 entry.pending=(async()=>{const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);try{const r=await fetch(url,{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error(`HTTP ${r.status}`);const data=await r.json();entry.data=data;entry.at=Date.now();entry.failures=0;entry.retry=0;return data;}catch(error){entry.failures++;entry.retry=Date.now()+Math.min(300000,15000*2**Math.min(entry.failures-1,5));throw error;}finally{clearTimeout(timer);entry.pending=undefined;}})();
 return entry.pending as Promise<T>;
}
export function usePublicFeed<T>(url:string,interval=60000){
 const [data,setData]=useState<T|undefined>(()=>entries.get(url)?.data as T|undefined);
 useEffect(()=>{let alive=true;let timer:ReturnType<typeof setTimeout>;async function refresh(){if(!alive)return;try{if(!document.hidden){const next=await publicFeed<T>(url,15000);if(alive)setData(next);}}catch{/* preserve last successful data */}finally{if(alive)timer=setTimeout(refresh,interval);}}void refresh();return()=>{alive=false;clearTimeout(timer);};},[url,interval]);return data;
}
