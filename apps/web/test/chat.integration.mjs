// Execute apenas contra ambiente descartável com Ollama simulado e vaga de teste.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

const root = process.env.LUME_TEST_URL;
test('chat usa contexto da conta, persiste e trata indisponibilidade', {skip:!root}, async () => {
  async function req(path,{cookie,body,method='GET',origin=root}={}) {
    const headers={origin}; if(cookie) headers.cookie=cookie; if(body) headers['content-type']='application/json';
    const response=await fetch(root+path,{method,headers,body:body ? JSON.stringify(body) : undefined});
    return {status:response.status,body:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]};
  }
  const suffix=randomUUID();
  const signup=email=>req('/api/auth',{method:'POST',body:{action:'signup',email,password:'senha-teste-segura'}});
  const a=await signup(`chat-a-${suffix}@example.test`),b=await signup(`chat-b-${suffix}@example.test`);
  assert.equal(a.status,200); assert.equal(b.status,200);
  const secret=`empresa-privada-${suffix}`;
  assert.equal((await req('/api/tracking',{cookie:a.cookie,method:'POST',body:{type:'company',name:secret}})).status,201);
  assert.equal((await req('/api/chat')).status,401);
  assert.equal((await req('/api/chat',{cookie:a.cookie,method:'POST',origin:'http://invalid.example',body:{message:'frontend'}})).status,403);
  const answer=await req('/api/chat',{cookie:a.cookie,method:'POST',body:{message:'frontend'}});
  assert.equal(answer.status,200); assert.match(answer.body.answer,new RegExp(secret)); assert.ok(answer.body.sources.length);
  const other=await req('/api/chat',{cookie:b.cookie,method:'POST',body:{message:'frontend'}});
  assert.equal(other.status,200); assert.ok(!other.body.answer.includes(secret));
  assert.equal((await req('/api/chat',{cookie:a.cookie})).body.messages.length,2);
  assert.equal((await req('/api/chat',{cookie:b.cookie})).body.messages.length,2);
  if (process.env.LUME_TEST_LIVE_FREEHIRE === 'true') {
    assert.equal((await req('/api/freehire-search',{method:'POST',body:{query:'frontend'}})).status,401);
    assert.equal((await req('/api/freehire-search',{cookie:a.cookie,method:'POST',origin:'http://invalid.example',body:{query:'frontend'}})).status,403);
    const search=await req('/api/freehire-search',{cookie:a.cookie,method:'POST',body:{query:'frontend'}});
    assert.equal(search.status,200); assert.ok(search.body.jobs.length > 0 && search.body.jobs.length <= 20);
    const ids=search.body.jobs.map(j => Number(j.id));
    const repeated=await req('/api/freehire-search',{cookie:a.cookie,method:'POST',body:{query:'frontend'}});
    assert.equal(repeated.status,200);
    assert.equal(new Set(repeated.body.jobs.map(j => j.id)).size,repeated.body.jobs.length);
    const selected=await req('/api/chat',{cookie:a.cookie,method:'POST',body:{message:'Explique estas vagas',searchJobIds:ids}});
    assert.equal(selected.status,200); assert.ok(selected.body.sources.length > 0);
    const bad=await req('/api/chat',{cookie:a.cookie,method:'POST',body:{message:'teste',searchJobIds:['1']}});
    assert.equal(bad.status,400);
    // Remove a segunda interação para manter as contagens testadas abaixo.
    await req('/api/chat',{cookie:a.cookie,method:'DELETE'});
    await req('/api/chat',{cookie:a.cookie,method:'POST',body:{message:'frontend'}});
  }
  const failure=await req('/api/chat',{cookie:a.cookie,method:'POST',body:{message:'mock-failure'}});
  assert.equal(failure.status,503); assert.equal((await req('/api/chat',{cookie:a.cookie})).body.messages.length,2);
  assert.equal((await req('/api/chat',{cookie:a.cookie,method:'DELETE'})).status,200);
  assert.equal((await req('/api/chat',{cookie:a.cookie})).body.messages.length,0);
  assert.equal((await req('/api/chat',{cookie:b.cookie})).body.messages.length,2);
});
