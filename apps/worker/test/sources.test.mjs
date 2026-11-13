import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapHackHQ, collect } from '../sources.mjs';
test('preserva desconhecidos e não confunde data do evento com prazo', () => {
 const [item] = mapHackHQ([{id:'1',title:'Evento',active:true,startDate:'2027-01-02',url:'javascript:alert(1)'}]);
 assert.equal(item.eventStart,'2027-01-02'); assert.equal(item.url,null); assert.equal(item.applicationDeadline,undefined);
});
test('filtra encerrados e valida a estrutura', async () => {
 assert.equal(mapHackHQ([{id:'a',title:'A',active:false}]).length,0);
 assert.throws(() => mapHackHQ({}));
 assert.equal((await collect('demo')).length,2);
});
