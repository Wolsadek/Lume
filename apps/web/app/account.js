'use client';
import { useEffect, useState } from 'react';

export default function Account({user, onChange}) {
  const [mode,setMode] = useState('login');
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const [weeklyDigestEnabled,setWeeklyDigestEnabled] = useState(false);
  const [notificationError,setNotificationError] = useState('');
  const [deliveries,setDeliveries] = useState([]);
  const [googleEnabled,setGoogleEnabled] = useState(false);
  const [queryError,setQueryError] = useState('');
  useEffect(() => { const error=new URLSearchParams(window.location.search).get('erro'); if(error) setQueryError(error === 'google_indisponivel' ? 'O login com Google ainda precisa ser configurado pelo administrador.' : 'Não foi possível concluir o login com Google. Tente novamente.'); }, []);
  useEffect(() => { fetch('/api/auth',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>setGoogleEnabled(Boolean(data?.googleEnabled))).catch(()=>{}); },[]);
  useEffect(() => { if (!user) {setWeeklyDigestEnabled(false);setDeliveries([]);return;} fetch('/api/notifications',{cache:'no-store'}).then(r => r.ok ? r.json() : null).then(data => {if(data) {setWeeklyDigestEnabled(data.weeklyDigestEnabled);setDeliveries(data.deliveries || []);}}).catch(() => {}); },[user]);
  async function changeDigest(enabled) { setNotificationError(''); try { const response=await fetch('/api/notifications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({weeklyDigestEnabled:enabled})}); const data=await response.json(); if(!response.ok) throw new Error(data.error); setWeeklyDigestEnabled(data.weeklyDigestEnabled); } catch(e) {setNotificationError(e.message || 'Não foi possível salvar.');} }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form = event.currentTarget;
    const body = user ? {action:'logout'} : {action:mode,...Object.fromEntries(new FormData(form))};
    try {
      const response = await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      onChange(result.user || null); form.reset();
      if (result.isNew) window.location.assign('/area/perfil?onboarding=1');
    } catch (e) { setError(e.message || 'Não foi possível acessar.'); } finally { setBusy(false); }
  }
  return <section className="panel account" id="conta" aria-labelledby="account-title"><h2 id="account-title">Sua conta.</h2>
    {user ? <><form onSubmit={submit}><p>Conectado como {user.email}.</p><button className="button button-dark" disabled={busy}>Sair</button></form><label className="check"><input type="checkbox" checked={weeklyDigestEnabled} onChange={e => changeDigest(e.target.checked)} /><span>Quero preparar um resumo semanal das vagas recomendadas. O envio só acontece se o administrador configurar SMTP.</span></label>{deliveries.length > 0 && <div className="digest-history"><strong>Últimos resumos</strong>{deliveries.map(item => <details key={item.id}><summary>{item.status === 'sent' ? 'Enviado' : item.status === 'pending_delivery' ? 'Aguardando envio' : item.status === 'failed' ? 'Falhou' : 'Ignorado'} · {String(item.period_start).slice(0,10)} a {String(item.period_end).slice(0,10)}</summary><ul>{(item.payload?.jobs || []).map(job => <li key={job.id}>{job.url ? <a href={job.url} target="_blank" rel="noreferrer">{job.title}</a> : job.title}{job.company ? ` · ${job.company}` : ''}</li>) || <li>Sem vagas no período.</li>}</ul></details>)}</div>}{notificationError && <p className="error" role="alert">{notificationError}</p>}</> : <><p>Entre para transformar descobertas em um caminho mais seu.</p><a className={'google-button '+(!googleEnabled?'is-disabled':'')} href={googleEnabled?'/api/auth/google':undefined} aria-disabled={!googleEnabled}><span aria-hidden="true">G</span> Continuar com Google</a>{!googleEnabled&&<p className="helper">Google em configuração. Enquanto isso, você pode entrar com e-mail.</p>}<div className="auth-divider"><span>ou</span></div><form onSubmit={submit}><div className="profile-fields"><label>E-mail<input type="email" name="email" autoComplete="email" maxLength={254} required /></label><label>Senha<input type="password" name="password" minLength={10} maxLength={128} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required /></label></div><div className="panel-actions"><button className="button button-dark" disabled={busy}>{mode === 'login' ? 'Entrar' : 'Criar conta'}</button><button type="button" className="text-button" onClick={() => {setMode(mode === 'login' ? 'signup' : 'login');setError('');}}>{mode === 'login' ? 'Criar conta' : 'Já tenho conta'}</button></div></form></>}{(error||queryError) && <p className="error" role="alert">{error||queryError}</p>}</section>;
}
