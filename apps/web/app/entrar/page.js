'use client';

import { useEffect, useState } from 'react';
import Account from '../account';
import SiteHeader from '../components/site-header';

export default function EnterPage() {
  const [user,setUser]=useState(null);
  useEffect(()=>{fetch('/api/auth',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>setUser(data?.user||null)).catch(()=>{});},[]);
  return <><SiteHeader/><main className="auth-page wrap"><div className="auth-intro"><p className="eyebrow">UMA EXPERIÊNCIA MAIS SUA <span>✳</span></p><h1>Descubra caminhos que combinam com você.</h1><p>Salve interesses, acompanhe programas e receba uma seleção de vagas mais relevante.</p></div><Account user={user} onChange={setUser}/></main></>;
}
