'use client';
import {useEffect,useState} from 'react';
export default function WaitLogo({active=true,label='Loading Gift Affairs'}:{active?:boolean;label?:string}){
 const [visible,setVisible]=useState(false);
 useEffect(()=>{if(!active){setVisible(false);return;}const t=setTimeout(()=>setVisible(true),300);return()=>clearTimeout(t)},[active]);
 return <div className={'wait-logo'+(active&&visible?' wait-logo-visible':'')} role="status" aria-live="polite" aria-hidden={!active||!visible}><img src="/logo-round.png" width={72} height={72} alt=""/><span>{label}</span></div>;
}
