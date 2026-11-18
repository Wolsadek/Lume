'use client';
import { useEffect, useState } from 'react';

export default function Chat({user}) {
  const [messages,setMessages] = useState([]), [message,setMessage] = useState(''), [error,setError] = useState(''), [busy,setBusy] = useState(false);
  const [searchQuery,setSearchQuery] = useState(''), [searchResult,setSearchResult] = useState(null), [searchBusy,setSearchBusy] = useState(false);
  useEffect(() => { let active=true; if (user) fetch('/api/chat',{cache:'no-store'}).then(r => {if (!r.ok) throw new Error('Não foi possível carregar a conversa.'); return r.json();}).then(d => {if (active) setMessages(d.messages);}).catch(e => {if (active) setError(e.message);}); return () => {active=false;}; }, [user]);
  async function submit(e) {
    e.preventDefault(); const input=message.trim(); if (!input || busy) return;
    setBusy(true); setError('');
    try {
      const payload={message:input}; if (searchResult) payload.searchJobIds=searchResult.jobs.map(job => Number(job.id));
      const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}); const d=await r.json();
      if (!r.ok) throw new Error(d.error);
      setMessages(current => [...current,{role:'user',content:input},{role:'assistant',content:d.answer,sources:d.sources}]); setMessage('');
    } catch (err) {setError(err.message || 'Não foi possível responder.');} finally {setBusy(false);}
  }
  async function clear() {
    if (!window.confirm('Apagar todo o histórico desta conversa?')) return;
    setBusy(true); setError('');
    try { const r=await fetch('/api/chat',{method:'DELETE'}); const d=await r.json(); if (!r.ok) throw new Error(d.error); setMessages([]); }
    catch (e) {setError(e.message || 'Não foi possível apagar a conversa.');} finally {setBusy(false);}
  }
  async function search(e) {
    e.preventDefault(); const query=searchQuery.trim(); if (query.length < 2 || searchBusy) return;
    setSearchBusy(true); setError(''); setSearchResult(null);
    try {
      const r=await fetch('/api/freehire-search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query})});
      const result=await r.json(); if (!r.ok) throw new Error(result.error);
      setSearchResult(result);
    } catch (e) {setError(e.message || 'Não foi possível pesquisar.');} finally {setSearchBusy(false);}
  }
  return <section className="panel chat-panel" id="chat" aria-labelledby="chat-title"><p className="eyebrow">CONVERSE COM O LUME <span>✳</span></p><h2 id="chat-title">Vamos descobrir juntos?</h2><p>Faça perguntas sobre as vagas já coletadas e seus acompanhamentos.</p>
    {!user ? <p>Entre na <a href="#conta">sua conta</a> para conversar.</p> : <><p className="helper">A conversa, suas preferências e os dados relevantes serão enviados ao Ollama configurado no servidor e armazenados no Lume. A conversa usa dados salvos e não altera acompanhamentos. Use a pesquisa abaixo para consultar o FreeHire; ela envia apenas os termos digitados e adiciona os resultados ao catálogo compartilhado.</p>
    <form className="chat-search" onSubmit={search}><label htmlFor="chat-search">Pesquisar vagas no FreeHire</label><input id="chat-search" type="search" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Ex.: frontend intern" minLength={2} maxLength={100} required /><button className="button button-dark" disabled={searchBusy || searchQuery.trim().length < 2}>{searchBusy ? 'Pesquisando…' : 'Pesquisar vagas ↗'}</button></form>
    {searchResult && <div className="chat-search-results" role="status"><strong>{searchResult.jobs.length} {searchResult.jobs.length === 1 ? 'vaga encontrada' : 'vagas encontradas'} para “{searchResult.query}”</strong><p>Confira a disponibilidade e os países aceitos em cada anúncio. O chat usará esta lista até você limpá-la.</p>{searchResult.jobs.length > 0 && <ul>{searchResult.jobs.map(job => <li key={job.id}>{job.url ? <a href={job.url} target="_blank" rel="noopener noreferrer">{job.title} ↗</a> : job.title}{job.company && ` · ${job.company}`}{job.location && ` · ${job.location}`}</li>)}</ul>}<button type="button" className="text-button" onClick={() => setSearchResult(null)}>Limpar seleção de pesquisa</button></div>}
    <div className="chat-history" aria-live="polite">{messages.length === 0 ? <p>Experimente: “Quais vagas de frontend foram encontradas?”</p> : messages.map((item,i) => <article className={'chat-message '+item.role} key={item.id || i}><strong>{item.role === 'user' ? 'Você' : 'Lume'}</strong><p>{item.content}</p>{item.sources?.length > 0 && <details><summary>Fontes consultadas ({item.sources.length})</summary><ul>{item.sources.map((s,k) => <li key={k}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}{s.company ? ` · ${s.company}` : ''} ↗</a>{s.checkedAt && <> · consulta: {new Date(s.checkedAt).toLocaleDateString('pt-BR')}</>}</li>)}</ul></details>}</article>)}</div>
    {error && <p className="error" role="alert">{error}</p>}<form onSubmit={submit}><label htmlFor="chat-message">Sua mensagem</label><textarea id="chat-message" value={message} onChange={e => setMessage(e.target.value)} maxLength={2000} rows={3} required /><div className="panel-actions"><button className="button button-dark" disabled={busy || !message.trim()}>{busy ? 'Pensando…' : 'Enviar mensagem ↗'}</button><button type="button" className="text-button" disabled={busy || !messages.length} onClick={clear}>Apagar conversa</button></div></form></>}
  </section>;
}
