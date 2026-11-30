'use client';

import { useState } from 'react';

export default function ResumeAnalyzer() {
  const [file,setFile]=useState(null),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[analysis,setAnalysis]=useState(''),[error,setError]=useState('');
  async function submit(e){e.preventDefault();if(!file||!consent)return;setBusy(true);setError('');setAnalysis('');try{const body=new FormData();body.append('resume',file);body.append('consent','yes');const response=await fetch('/api/resume',{method:'POST',body});const data=await response.json();if(!response.ok)throw new Error(data.error);setAnalysis(data.analysis);}catch(err){setError(err.message||'Não foi possível analisar.');}finally{setBusy(false);}}
  return <form onSubmit={submit}><label className="upload"><strong>Escolha seu currículo</strong><span>PDF com texto selecionável ou TXT · até 3 MB</span><input type="file" accept=".pdf,.txt,application/pdf,text/plain" onChange={e=>setFile(e.target.files?.[0]||null)} required/></label><label className="check"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>Concordo em enviar meu currículo para análise pelo Ollama configurado. O Lume não salva o arquivo nem o texto.</span></label><div className="panel-actions"><button className="button button-dark" disabled={!file||!consent||busy}>{busy?'Analisando…':'Analisar currículo'}</button></div>{error&&<p className="error" role="alert">{error}</p>}{analysis&&<div className="analysis" aria-live="polite"><strong>Sugestões para revisar</strong><p>{analysis}</p><small>A IA pode se enganar; revise as sugestões antes de usar.</small></div>}</form>;
}
