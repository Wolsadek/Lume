'use client';

import { useEffect, useState } from 'react';
import ThemeToggle from './theme-toggle';

export default function SiteHeader() {
  const [user, setUser] = useState(null);
  useEffect(() => { fetch('/api/auth', {cache:'no-store'}).then(r => r.ok ? r.json() : null).then(data => setUser(data?.user || null)).catch(() => {}); }, []);
  return <header className="header">
    <a className="brand" href="/" aria-label="Lume, início"><span className="brand-mark" aria-hidden="true">✳</span> lume<span className="brand-dot">.</span></a>
    <nav aria-label="Navegação principal"><a href="/#explorar">Explorar</a><a href="/vagas">Vagas</a></nav>
    <div className="header-actions"><ThemeToggle /><a className="header-cta" href={user ? '/area' : '/entrar'}>{user ? 'Minha área' : 'Entrar'} <span>↗</span></a></div>
  </header>;
}
