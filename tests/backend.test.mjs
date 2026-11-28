import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/server/server.mjs';

test('a demonstração se apresenta como simulação antes do envio de uma foto', async t => {
  const server = createServer({ provider: { simulated: true } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/health`);
  assert.equal((await response.json()).identification, 'simulated');
});

test('API local valida entrada e não inventa identificação sem provedor', async (t) => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}`;
  const health = await fetch(`${url}/api/health`);
  assert.equal(health.status, 200);
  assert.equal((await health.json()).identification, 'not_configured');
  const wrongType = await fetch(`${url}/api/identification`, { method: 'POST', body: 'texto' });
  assert.equal(wrongType.status, 415);
  const invalid = await fetch(`${url}/api/identification`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: 'não é foto' });
  assert.equal(invalid.status, 400);
  // Assinatura sintética: testa o limite de validação, não uma identificação real.
  const pending = await fetch(`${url}/api/identification`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: Buffer.from([255, 216, 255, 217]) });
  assert.equal(pending.status, 503);
  assert.equal((await pending.json()).error.code, 'PROVIDER_NOT_CONFIGURED');
  assert.equal((await fetch(`${url}/api/identification`)).status, 405);
  assert.equal((await fetch(`${url}/api/missing`)).status, 404);
});
