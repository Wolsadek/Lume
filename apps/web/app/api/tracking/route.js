import { pool } from '../../../lib/server';
import { sessionUser, sameOrigin } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

function text(value, limit) {
  return typeof value === 'string' && value.trim().length <= limit ? value.trim() : '';
}
function url(value) {
  if (!value) return null;
  try { const parsed = new URL(value); return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : null; } catch { return null; }
}
function date(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? value : null;
}
function id(value) { return Number.isSafeInteger(value) && value > 0 ? value : null; }

export async function GET(request) {
  try {
    const user = await sessionUser(request);
    if (!user) return Response.json({error:'Entre na sua conta.'}, {status:401});
    const [companies, programs, editions] = await Promise.all([
      pool.query('SELECT * FROM tracked_companies WHERE owner_id=$1 ORDER BY name, id', [user.id]),
      pool.query('SELECT p.* FROM tracked_programs p JOIN tracked_companies c ON c.id=p.company_id WHERE c.owner_id=$1 ORDER BY p.name, p.id', [user.id]),
      pool.query('SELECT e.* FROM program_editions e JOIN tracked_programs p ON p.id=e.program_id JOIN tracked_companies c ON c.id=p.company_id WHERE c.owner_id=$1 ORDER BY e.opened_on DESC, e.id DESC', [user.id])
    ]);
    return Response.json({ companies: companies.rows, programs: programs.rows, editions: editions.rows });
  } catch (error) { console.error('tracking', error.message); return Response.json({error:'Não foi possível carregar o acompanhamento.'}, {status:503}); }
}

export async function POST(request) {
  if (!sameOrigin(request)) return Response.json({error:'Origem inválida.'}, {status:403});
  try {
    const user = await sessionUser(request);
    if (!user) return Response.json({error:'Entre na sua conta.'}, {status:401});
    const body = await request.json();
    let result;
    if (body.type === 'company') {
      const name = text(body.name, 200), link = url(body.careersUrl);
      if (!name || (body.careersUrl && !link)) return Response.json({error:'Informe um nome e um link HTTP ou HTTPS válido.'}, {status:400});
      result = await pool.query('INSERT INTO tracked_companies(name, careers_url, owner_id) VALUES ($1,$2,$3) RETURNING *', [name,link,user.id]);
    } else if (body.type === 'program') {
      const name = text(body.name, 200), company = id(body.companyId), reminder = body.reminderDate ? date(body.reminderDate) : null;
      if (!name || !company || (body.reminderDate && !reminder)) return Response.json({error:'Informe empresa, nome e uma data válida.'}, {status:400});
      result = await pool.query('INSERT INTO tracked_programs(company_id,name,reminder_date) SELECT id,$2,$3 FROM tracked_companies WHERE id=$1 AND owner_id=$4 RETURNING *', [company,name,reminder,user.id]);
    } else if (body.type === 'edition') {
      const program = id(body.programId), opened = date(body.openedOn), link = url(body.sourceUrl), notes = text(body.notes || '', 1000);
      if (!program || !opened || !link || (body.notes && !notes)) return Response.json({error:'Informe uma data, um link válido e observações de até 1000 caracteres.'}, {status:400});
      result = await pool.query('INSERT INTO program_editions(program_id,opened_on,source_url,notes) SELECT p.id,$2,$3,$4 FROM tracked_programs p JOIN tracked_companies c ON c.id=p.company_id WHERE p.id=$1 AND c.owner_id=$5 RETURNING *', [program,opened,link,notes || null,user.id]);
    } else return Response.json({error:'Tipo inválido.'}, {status:400});
    if (!result.rowCount) return Response.json({error:'Registro relacionado não encontrado.'}, {status:404});
    return Response.json({item:result.rows[0]}, {status:201});
  } catch (error) { console.error('tracking', error.message); return Response.json({error:'Não foi possível salvar o acompanhamento.'}, {status:500}); }
}

export async function PATCH(request) {
  if (!sameOrigin(request)) return Response.json({error:'Origem inválida.'}, {status:403});
  try {
    const user = await sessionUser(request);
    if (!user) return Response.json({error:'Entre na sua conta.'}, {status:401});
    const body = await request.json();
    const program = id(body.programId), reminder = body.reminderDate ? date(body.reminderDate) : null;
    if (!program || (body.reminderDate && !reminder)) return Response.json({error:'Informe um programa e uma data válida.'}, {status:400});
    const result = await pool.query('UPDATE tracked_programs p SET reminder_date=$2 FROM tracked_companies c WHERE p.id=$1 AND p.company_id=c.id AND c.owner_id=$3 RETURNING p.*', [program,reminder,user.id]);
    if (!result.rowCount) return Response.json({error:'Programa não encontrado.'}, {status:404});
    return Response.json({item:result.rows[0]});
  } catch (error) { console.error('tracking', error.message); return Response.json({error:'Não foi possível atualizar o lembrete.'}, {status:500}); }
}
