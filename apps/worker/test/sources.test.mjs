import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapHackHQ, mapFreeHire, collect } from '../sources.mjs';
test('preserva desconhecidos e não confunde data do evento com prazo', () => {
 const [item] = mapHackHQ([{id:'1',title:'Evento',active:true,startDate:'2027-01-02',url:'javascript:alert(1)'}]);
 assert.equal(item.eventStart,'2027-01-02'); assert.equal(item.url,null); assert.equal(item.applicationDeadline,undefined);
});
test('normaliza vagas FreeHire sem inventar localização ou estado', () => {
 const [item] = mapFreeHire({data:[{public_slug:'vaga-1',title:'Frontend',url:'javascript:alert(1)',posted_at:'inválido',countries:null,enrichment:{}}]});
 assert.equal(item.id,'vaga-1'); assert.equal(item.url,null); assert.equal(item.postedAt,null);
 assert.deepEqual(item.countries,[]); assert.equal(item.closedAt,null); assert.equal(item.seniority,null);
 assert.throws(() => mapFreeHire({error:'indisponível'}));
});
test('busca FreeHire combina resultados sem duplicar e falha explicitamente', async () => {
 const original = globalThis.fetch;
 try {
  let count = 0;
  globalThis.fetch = async () => ({ok:true,text:async () => JSON.stringify({data:[{public_slug:'x',title:`Vaga ${++count}`}]})});
  const jobs = await collect('freehire');
  assert.equal(jobs.length,1); assert.equal(jobs[0].title,'Vaga 2');
  globalThis.fetch = async () => ({ok:false,status:503});
  await assert.rejects(collect('freehire'),/503/);
 } finally { globalThis.fetch = original; }
});
test('filtra encerrados e valida a estrutura', async () => {
 assert.equal(mapHackHQ([{id:'a',title:'A',active:false}]).length,0);
 assert.throws(() => mapHackHQ({}));
 assert.equal((await collect('demo')).length,2);
});
