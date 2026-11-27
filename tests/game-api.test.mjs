import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/server/server.mjs';

test('fluxo HTTP: sessão, pistas, hipótese, coleção e taxonomia', async t => {
  const server = createServer({ taxonomyProvider: { match: async query => ({ ...query, state: 'matched', source: 'test_double' }) } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const start = await fetch(`${base}/api/game/sessions`, { method: 'POST' });
  assert.equal(start.status, 201);
  const { sessionId } = await start.json();
  const headers = { 'X-BioDex-Session': sessionId, 'Content-Type': 'application/json' };
  const roundResponse = await fetch(`${base}/api/game/rounds`, { method: 'POST', headers });
  const round = await roundResponse.json();
  assert.equal(round.state, 'hidden');
  const clue = await fetch(`${base}/api/game/rounds/${round.id}/clue`, { method: 'POST', headers });
  assert.equal((await clue.json()).clues.length, 1);
  const invalid = await fetch(`${base}/api/game/rounds/${round.id}/guess`, { method: 'POST', headers, body: '{' });
  assert.equal(invalid.status, 400);
  const guess = await fetch(`${base}/api/game/rounds/${round.id}/guess`, { method: 'POST', headers, body: JSON.stringify({ answer: 'Umbuzeiro', justification: 'As pistas sobre o fruto sustentam minha hipótese.' }) });
  assert.equal((await guess.json()).state, 'unlocked');
  const collection = await fetch(`${base}/api/collection`, { headers });
  assert.equal((await collection.json()).entries.length, 1);
  assert.equal((await fetch(`${base}/api/collection`)).status, 401);
  const taxonomy = await fetch(`${base}/api/taxonomy`, { method: 'POST', headers, body: JSON.stringify({ scientificName: 'Mangifera indica' }) });
  assert.equal((await taxonomy.json()).source, 'test_double');
});

