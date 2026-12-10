'use client';
import {useEffect,useState,useTransition,createContext,useContext} from 'react';
import Link from 'next/link';
import WaitLogo from './WaitLogo';
import {usePathname,useRouter} from 'next/navigation';
import {Menu, X, LogOut} from 'lucide-react';
const groups = [
 ['Store',[['Overview','/admin'],['Orders','/admin#orders'],['Products & inventory','/admin#products'],['Collections','/admin/collections'],['Shipping & AWB','/admin/shipping'],['Bills & invoices','/admin/billing'],['Customers','/admin/customers'],['Corporate gifting','/admin/corporate'],['Discounts','/admin/coupons']]],
 ['Website',[['Themes','/admin/themes'],['Content editor','/admin/visual'],['Media library','/admin/media'],['Storefront notices','/admin/notices']]],
 ['Business',[['Reports','/admin/reports'],['Settings','/admin/settings']]]
] as const;
const SessionContext=createContext(false);
export const useAdminSession=()=>useContext(SessionContext);
export default function AdminNavigation({children,authenticated}:{children:React.ReactNode;authenticated:boolean}) {
 const path=usePathname(),router=useRouter(); const [open,setOpen]=useState(false),[hash,setHash]=useState('');
 const [pending,startTransition]=useTransition();
 useEffect(()=>{const sync=()=>setHash(window.location.hash);sync();window.addEventListener('hashchange',sync);window.addEventListener('popstate',sync);return()=>{window.removeEventListener('hashchange',sync);window.removeEventListener('popstate',sync)}},[path]);
 async function logout(){try{const r=await fetch('/api/admin/session',{method:'DELETE'});if(!r.ok)throw Error();window.location.replace('/admin');}catch{window.alert('Sign out failed. Please retry.')}}
 if(!authenticated)return <SessionContext.Provider value={false}>{children}</SessionContext.Provider>;
 const current=path+hash;
 return <SessionContext.Provider value={true}><div className="admin-shell admin-unified"><button className="admin-menu-toggle" aria-expanded={open} aria-controls="admin-navigation" onClick={()=>setOpen(!open)}>{open?<X size={20}/>:<Menu size={20}/>} Admin menu</button><aside id="admin-navigation" data-lenis-prevent className={'admin-side unified-side'+(open?' is-open':'')}><div className="admin-brand">GIFT <i>AFFAIRS</i><small>ADMIN STUDIO</small></div><nav aria-label="Admin navigation">{groups.map(([group,items])=><div className="admin-nav-group" key={group}><h2>{group}</h2>{items.map(([label,href])=><Link key={href} href={href} prefetch={false} aria-current={current===href?'page':undefined} onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;setOpen(false);if(href.split('#')[0]===path){e.preventDefault();window.location.hash=href.includes('#')?href.split('#')[1]:'';setHash(window.location.hash);return;}e.preventDefault();startTransition(()=>router.push(href));}}>{label}</Link>)}</div>)}</nav><div className="admin-nav-group"><h2>Quick links</h2><a href="/" target="_blank" rel="noopener">View storefront ↗</a><button onClick={logout}><LogOut size={16}/> Sign out</button></div></aside>{open&&<button className="admin-menu-backdrop" aria-label="Close navigation" onClick={()=>setOpen(false)}/>}<div className="admin-workspace" aria-busy={pending}><WaitLogo active={pending}/>{children}</div></div></SessionContext.Provider>
}
