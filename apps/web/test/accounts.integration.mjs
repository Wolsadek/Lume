// Execute somente contra um ambiente de teste descartável: cria duas contas e registros.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const root = process.env.LUME_TEST_URL;
test('contas isolam acompanhamentos e avaliações', {skip:!root}, async () => {
  async function req(path, {cookie, body, method='GET', origin=root}={}) {
    const headers = {origin};
    if (cookie) headers.cookie = cookie;
    if (body) headers['content-type'] = 'application/json';
    const response = await fetch(root + path, {method, headers, body:body ? JSON.stringify(body) : undefined});
    return {status:response.status, body:await response.json(), cookie:response.headers.get('set-cookie')?.split(';')[0]};
  }
  const suffix = randomUUID();
  const signup = email => req('/api/auth', {method:'POST',body:{action:'signup',email,password:'senha-teste-segura'}});
  const a = await signup(`a-${suffix}@example.test`), b = await signup(`b-${suffix}@example.test`);
  assert.equal(a.status,200); assert.equal(b.status,200);
  assert.equal((await req('/api/profile',{cookie:a.cookie,method:'POST',body:{goals:['career'],place:'internacional',stage:'Graduação'}})).status,200);
  assert.equal((await req('/api/profile',{cookie:a.cookie})).body.profile.goals[0],'career');
  assert.equal((await req('/api/profile',{cookie:b.cookie})).body.profile,null);
  assert.equal((await req('/api/notifications',{cookie:a.cookie})).body.weeklyDigestEnabled,false);
  assert.equal((await req('/api/notifications',{cookie:a.cookie,method:'POST',body:{weeklyDigestEnabled:true}})).status,200);
  assert.equal((await req('/api/notifications',{cookie:a.cookie})).body.weeklyDigestEnabled,true);
  assert.equal((await req('/api/notifications',{cookie:b.cookie})).body.weeklyDigestEnabled,false);
  assert.equal((await req('/api/tracking')).status,401);
  const company = await req('/api/tracking',{cookie:a.cookie,method:'POST',body:{type:'company',name:'Empresa de teste'}});
  assert.equal(company.status,201);
  const program = await req('/api/tracking',{cookie:a.cookie,method:'POST',body:{type:'program',name:'Estágio',companyId:Number(company.body.item.id)}});
  assert.equal(program.status,201);
  const programId = Number(program.body.item.id);
  assert.equal((await req('/api/tracking',{cookie:a.cookie,method:'POST',body:{type:'edition',programId,openedOn:'2026-08-01',sourceUrl:'https://example.com'}})).status,201);
  assert.deepEqual((await req('/api/tracking',{cookie:b.cookie})).body,{companies:[],programs:[],editions:[]});
  assert.equal((await req('/api/tracking',{cookie:b.cookie,method:'POST',body:{type:'program',name:'Outro',companyId:Number(company.body.item.id)}})).status,404);
  assert.equal((await req('/api/tracking',{cookie:b.cookie,method:'POST',body:{type:'edition',programId,openedOn:'2026-01-01',sourceUrl:'https://example.com'}})).status,404);
  assert.equal((await req('/api/tracking',{cookie:b.cookie,method:'PATCH',body:{programId,reminderDate:'2028-01-01'}})).status,404);
  assert.equal((await req('/api/tracking',{cookie:a.cookie,origin:'http://invalid.example',method:'POST',body:{type:'company',name:'Inválido'}})).status,403);
  const jobs = (await req('/api/opportunities')).body.jobs;
  assert.ok(jobs.length, 'O ambiente de teste precisa de uma vaga cadastrada');
  const jobId = Number(jobs[0].id);
  assert.equal((await req('/api/feedback',{cookie:a.cookie,method:'POST',body:{jobId,sentiment:'liked',reason:'Teste'}})).status,200);
  assert.equal((await req('/api/feedback',{cookie:b.cookie})).body.feedback.length,0);
  assert.equal((await req('/api/feedback',{cookie:a.cookie})).body.feedback.length,1);
  assert.equal((await req('/api/feedback',{cookie:a.cookie,method:'POST',body:{jobId,sentiment:'clear'}})).status,200);
  assert.equal((await req('/api/feedback',{cookie:a.cookie})).body.feedback.length,0);
  assert.equal((await req('/api/auth',{cookie:a.cookie,method:'POST',body:{action:'logout'}})).status,200);
  assert.equal((await req('/api/tracking',{cookie:a.cookie})).status,401);
});
