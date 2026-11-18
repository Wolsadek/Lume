'use client';

import { useEffect, useState } from 'react';

const displayDate = value => value ? String(value).slice(0, 10).split('-').reverse().join('/') : 'Não definida';

export default function Tracking({user}) {
  const [data, setData] = useState({companies:[], programs:[], editions:[]});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  async function refresh() {
    try {
      const res = await fetch('/api/tracking', {cache:'no-store'});
      if (!res.ok) throw new Error('Não foi possível carregar o acompanhamento.');
      setData(await res.json()); setError('');
    } catch (err) { setError(err.message); }
  }
  useEffect(() => { setData({companies:[],programs:[],editions:[]}); setError(''); setNotice(''); if (user) refresh(); }, [user]);
  async function submit(event, type) {
    event.preventDefault();
    const form = event.currentTarget, values = Object.fromEntries(new FormData(form));
    if (values.companyId) values.companyId = Number(values.companyId);
    if (values.programId) values.programId = Number(values.programId);
    setBusy(true); setError(''); setNotice('');
    try {
      const res = await fetch('/api/tracking', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({type,...values})});
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      form.reset(); await refresh(); setNotice('Salvo para acompanhamento.');
    } catch (err) { setError(err.message || 'Não foi possível salvar.'); } finally { setBusy(false); }
  }
  async function updateReminder(event, programId) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const reminderDate = new FormData(event.currentTarget).get('reminderDate');
      const res = await fetch('/api/tracking', {method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({programId:Number(programId),reminderDate})});
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      await refresh(); setNotice('Lembrete atualizado.');
    } catch (err) { setError(err.message || 'Não foi possível atualizar.'); } finally { setBusy(false); }
  }
  return <section className="catalog wrap tracking" id="acompanhar" aria-labelledby="tracking-title">
    <div className="section-heading"><div><p className="eyebrow">PARA NÃO PERDER DE VISTA <span>✳</span></p><h2 id="tracking-title">Empresas e <em>programas.</em></h2><p>Guarde empresas, edições anteriores e uma data para pesquisar novamente.</p></div></div>
    <p className="filter-note">Seu acompanhamento é individual. Um lembrete é uma data para pesquisar novamente, não uma confirmação de abertura. Ainda não há consulta automática nem envio de e-mail.</p>
    {!user ? <p>Entre na <a href="#conta">sua conta</a> para acompanhar empresas e programas.</p> : <>
    {error && <p className="error" role="alert">{error}</p>}{notice && <p className="notice" role="status">{notice}</p>}
    <div className="tracking-forms">
      <form onSubmit={e => submit(e,'company')}><h3>Adicionar empresa</h3><label>Nome<input name="name" maxLength={200} required /></label><label>Link de carreiras (opcional)<input name="careersUrl" type="url" maxLength={2048} /></label><button className="button button-dark" disabled={busy}>Salvar empresa</button></form>
      <form onSubmit={e => submit(e,'program')}><h3>Adicionar programa</h3><label>Empresa<select name="companyId" defaultValue="" required><option value="" disabled>Selecione uma empresa</option>{data.companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Nome do programa<input name="name" maxLength={200} required /></label><label>Pesquisar novamente em (opcional)<input name="reminderDate" type="date" /></label><button className="button button-dark" disabled={busy || !data.companies.length}>Salvar programa</button></form>
      <form onSubmit={e => submit(e,'edition')}><h3>Registrar edição anterior</h3><label>Programa<select name="programId" defaultValue="" required><option value="" disabled>Selecione um programa</option>{data.programs.map(p => <option key={p.id} value={p.id}>{p.name} · {data.companies.find(c => c.id === p.company_id)?.name}</option>)}</select></label><label>Data de abertura<input name="openedOn" type="date" required /></label><label>Link da fonte<input name="sourceUrl" type="url" maxLength={2048} required /></label><label>Observações (opcional)<input name="notes" maxLength={1000} /></label><button className="button button-dark" disabled={busy || !data.programs.length}>Salvar edição</button></form>
    </div>
    <div className="tracking-list">{!data.companies.length ? <p>Nenhuma empresa acompanhada ainda.</p> : data.companies.map(c => <article key={c.id}><h3>{c.name}</h3>{c.careers_url && <a href={c.careers_url} target="_blank" rel="noopener noreferrer">Página de carreiras ↗</a>}{data.programs.filter(p => p.company_id === c.id).map(p => <div className="tracking-program" key={p.id}><strong>{p.name}</strong><p>Pesquisar novamente: {displayDate(p.reminder_date)}</p><form onSubmit={e => updateReminder(e,p.id)}><label>Alterar data <input name="reminderDate" type="date" defaultValue={p.reminder_date ? String(p.reminder_date).slice(0,10) : ''} /></label> <button disabled={busy}>Atualizar lembrete</button></form>{data.editions.filter(e => e.program_id === p.id).map(e => <p key={e.id}>Edição anterior: abertura em {displayDate(e.opened_on)} · <a href={e.source_url} target="_blank" rel="noopener noreferrer">Fonte ↗</a>{e.notes && <> · {e.notes}</>}</p>)}</div>)}</article>)}</div></>}
  </section>;
}
