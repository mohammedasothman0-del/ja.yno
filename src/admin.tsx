import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {AdminDashboard} from './components/AdminDashboard';
import type {Language,MenuData} from './types';
import './index.css';
function Admin(){const [lang,setLang]=useState<Language>('ar'),[menu,setMenu]=useState<MenuData|null>(null),[token,setToken]=useState<string|null>(null);useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr'},[lang]);useEffect(()=>{if(token)fetch('/api/menu',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('menu');return r.json()}).then(setMenu).catch(()=>setMenu(null));},[token]);return <AdminDashboard lang={lang} menuData={menu} token={token} onTokenChange={setToken} onMenuUpdated={setMenu} onClose={()=>location.assign('/')} onToggleLang={()=>setLang(l=>l==='ar'?'en':'ar')}/>};createRoot(document.getElementById('root')!).render(<Admin/>);
