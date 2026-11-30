'use client';

import { useEffect, useState } from 'react';

export default function PrivateGuard({children}) {
  const [state, setState] = useState('loading');
  useEffect(() => { fetch('/api/auth',{cache:'no-store'}).then(r => r.ok ? r.json() : {user:null}).then(data => setState(data.user ? 'ready' : 'anonymous')).catch(() => setState('anonymous')); }, []);
  if (state === 'loading') return <main className="private-page wrap"><p className="helper">Carregando sua área…</p></main>;
  if (state === 'anonymous') return <main className="private-page wrap"><section className="auth-card"><p className="eyebrow">SUA ÁREA NO LUME <span>✳</span></p><h1>Personalize suas descobertas.</h1><p>Entre para salvar seus interesses, receber recomendações, analisar seu currículo e acompanhar programas.</p><a className="button button-dark" href="/entrar">Entrar ou criar conta</a></section></main>;
  return children;
}
