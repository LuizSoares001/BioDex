import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/server/server.mjs';
import { createINaturalistClient } from '../src/server/integrations/inaturalist/client.mjs';
import { createIdentificationPipeline } from '../src/modules/identification/pipeline.mjs';

test('upload chega ao adaptador e retorna candidatos enriquecidos (serviços simulados)', async t => {
  const visualProvider = createINaturalistClient({ token: 'synthetic-test-only', fetcher: async (url, options) => {
    assert.equal(options.body.get('image').type, 'image/jpeg');
    return Response.json({ results: [{ score: 75, source_type: 'visual', taxon: { id: 123, name: 'Testus ficticius', rank: 'species' } }] });
  } });
  const provider = createIdentificationPipeline({ visualProvider, taxonomyProvider: { match: async () => ({ state: 'matched', acceptedName: 'Testus ficticius' }) } });
  const server = createServer({ provider });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(`${base}/api/identification`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: Buffer.from([255, 216, 255, 217]) });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.candidates[0].scientificName, 'Testus ficticius');
  assert.equal(result.candidates[0].taxonomy.state, 'matched');
  const html = await fetch(base).then(value => value.text());
  assert.match(html, /Scanner de campo/);
  assert.doesNotMatch(html, /name="justification"[^>]*required/);
});
