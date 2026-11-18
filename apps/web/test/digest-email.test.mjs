import { test } from 'node:test';
import assert from 'node:assert/strict';
import { digestMessage } from '../lib/digest-email.js';

test('digest escapa campos vindos de fontes e mantém links no texto', () => {
  const message=digestMessage({email:'pessoa@example.test',payload:{jobs:[{title:'<script>',company:'Empresa & Cia',url:'https://example.test/vaga'}]}});
  assert.equal(message.to,'pessoa@example.test');
  assert.match(message.html,/&lt;script&gt;/);
  assert.doesNotMatch(message.html,/<script>/);
  assert.match(message.text,/https:\/\/example.test\/vaga/);
});
