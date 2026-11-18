import { pool } from '../../../lib/server';
import { sameOrigin, sessionUser } from '../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
function safeUrl(value) { try { const u=new URL(value); return ['http:','https:'].includes(u.protocol) ? u.href : null; } catch { return null; } }
function timestamp(value) { return typeof value === 'string' && !Number.isNaN(Date.parse(value)) ? new Date(value).toISOString() : null; }

export async function POST(request) {
  if (!sameOrigin(request)) return Response.json({error:'Origem inválida.'},{status:403});
  let client;
  try {
    const user=await sessionUser(request);
    if (!user) return Response.json({error:'Entre na sua conta.'},{status:401});
    const body=await request.json();
    const query=typeof body.query === 'string' ? body.query.trim() : '';
    if (query.length < 2 || query.length > 100) return Response.json({error:'Use de 2 a 100 caracteres nos termos da busca.'},{status:400});
    const url=new URL('https://freehire.me/api/v1/jobs/search');
    url.searchParams.set('q',query); url.searchParams.set('limit','20');
    let response;
    try { response=await fetch(url,{signal:AbortSignal.timeout(15000),headers:{'User-Agent':'Lume-academic-prototype'}}); }
    catch (e) { console.error('freehire search',e.message); return Response.json({error:'Não foi possível acessar o FreeHire. Tente novamente.'},{status:503}); }
    if (!response.ok) return Response.json({error:`O FreeHire não respondeu à busca (HTTP ${response.status}).`},{status:503});
    const raw=await response.text();
    if (raw.length > 5_000_000) return Response.json({error:'A resposta do FreeHire excedeu o limite.'},{status:502});
    let data;
    try { data=JSON.parse(raw); } catch { return Response.json({error:'Resposta inválida do FreeHire.'},{status:502}); }
    if (!Array.isArray(data.data)) return Response.json({error:'Formato inesperado do FreeHire.'},{status:502});
    const unique=new Map();
    for (const item of data.data.slice(0,20)) {
      if (!item || typeof item.public_slug !== 'string' || !item.public_slug.trim() || typeof item.title !== 'string' || !item.title.trim()) continue;
      unique.set(item.public_slug, item);
    }
    client=await pool.connect(); await client.query('BEGIN');
    const jobs=[];
    for (const item of unique.values()) {
      const result=await client.query(`INSERT INTO jobs(source,source_id,title,company,url,location,countries,work_mode,seniority,posted_at,closed_at)
        VALUES('freehire',$1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        ON CONFLICT(source,source_id) DO UPDATE SET title=EXCLUDED.title,company=EXCLUDED.company,url=EXCLUDED.url,location=EXCLUDED.location,countries=EXCLUDED.countries,work_mode=EXCLUDED.work_mode,seniority=EXCLUDED.seniority,posted_at=EXCLUDED.posted_at,closed_at=EXCLUDED.closed_at,last_checked_at=now()
        RETURNING id,title,company,url,location,work_mode,seniority,last_checked_at`, [item.public_slug,item.title,typeof item.company === 'string' ? item.company : null,safeUrl(item.url),typeof item.location === 'string' ? item.location : null,Array.isArray(item.countries) ? item.countries.filter(v => typeof v === 'string') : [],typeof item.work_mode === 'string' ? item.work_mode : null,typeof item.enrichment?.seniority === 'string' ? item.enrichment.seniority : null,timestamp(item.posted_at),timestamp(item.closed_at)]);
      jobs.push(result.rows[0]);
    }
    await client.query('COMMIT');
    return Response.json({jobs,query},{headers:{'Cache-Control':'no-store'}});
  } catch (e) {
    if (client) await client.query('ROLLBACK');
    console.error('freehire search',e.message);
    return Response.json({error:'Não foi possível concluir a busca.'},{status:500});
  } finally {client?.release();}
}
