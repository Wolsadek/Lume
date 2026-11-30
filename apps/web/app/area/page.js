'use client';

import { useEffect, useState } from 'react';
import SiteHeader from '../components/site-header';
import PrivateGuard from '../components/private-guard';

export default function AreaPage() {
  const [recommendations,setRecommendations]=useState([]),[configured,setConfigured]=useState(false);
  useEffect(()=>{fetch('/api/recommendations',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(data){setRecommendations(data.recommendations||[]);setConfigured(data.configured);}}).catch(()=>{});},[]);
  return <><SiteHeader/><PrivateGuard><main className="private-page wrap"><p className="eyebrow">MINHA ÁREA <span>✳</span></p><h1>Seu caminho começa por aqui.</h1><p className="private-lead">Organize o que importa agora e deixe o Lume te ajudar a encontrar o próximo passo.</p><div className="area-links"><a href="/area/perfil"><strong>Meu perfil</strong><span>Defina seus interesses e preferências.</span></a><a href="/area/curriculo"><strong>Currículo</strong><span>Receba sugestões privadas para revisar.</span></a><a href="/area/acompanhamentos"><strong>Acompanhamentos</strong><span>Não perca empresas e programas de vista.</span></a></div><section className="recommendations"><h2>Para você.</h2>{!configured?<p>Conte o que procura no seu <a href="/area/perfil">perfil</a> para receber uma seleção personalizada.</p>:recommendations.length?<div className="opportunity-grid">{recommendations.map(job=><article className="opportunity" key={job.id}><span className="card-tag">RECOMENDADA</span><h3>{job.title}</h3><p className="organizer">{job.company||'Empresa não informada'}</p><p className="card-note">{job.reasons.join(' · ')}</p>{job.url&&<a className="recommendation-link" href={job.url} target="_blank" rel="noreferrer">Ver anúncio</a>}</article>)}</div>:<p>Ainda não há vagas com seus critérios. Tente ajustar o perfil ou volte mais tarde.</p>}</section></main></PrivateGuard></>;
}
