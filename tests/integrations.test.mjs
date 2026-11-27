import test from 'node:test';
import assert from 'node:assert/strict';
import { createGbifClient, CHECKLIST_KEY } from '../src/server/integrations/gbif/client.mjs';
import { createINaturalistClient } from '../src/server/integrations/inaturalist/client.mjs';
import { createIdentificationPipeline } from '../src/modules/identification/pipeline.mjs';

test('GBIF preserva checklist e não aceita correspondência aproximada como fato', async () => {
  const client = createGbifClient({ fetcher: async url => {
    assert.equal(url.searchParams.get('checklistKey'), CHECKLIST_KEY);
    assert.equal(url.searchParams.get('scientificName'), 'Mangifera indica');
    return Response.json({ usage: { key: '72SKV', name: 'Mangifera indica L.', rank: 'SPECIES' }, diagnostics: { matchType: 'FUZZY', confidence: 95 } });
  } });
  const mapping = await client.match({ scientificName: 'Mangifera indica', rank: 'species' });
  assert.equal(mapping.state, 'ambiguous');
  assert.equal(mapping.acceptedName, null);
  assert.equal(mapping.acceptedTaxonId, null);
});

test('iNaturalist usa multipart autenticado e mantém score original', async () => {
  const client = createINaturalistClient({ token: 'synthetic-test-token', fetcher: async (url, options) => {
    assert.equal(url, 'https://api.inaturalist.org/v2/taxa/suggest');
    assert.equal(options.headers.Authorization, 'Bearer synthetic-test-token');
    assert.equal(options.body.get('source'), 'visual');
    assert.ok(options.body.get('image') instanceof Blob);
    return Response.json({ results: [{ source_type: 'visual', score: 87, taxon: { id: 1, name: 'Testus ficticius', rank: 'species' } }] });
  } });
  const result = await client.identify({ bytes: Buffer.from('synthetic'), mediaType: 'image/jpeg' });
  assert.equal(result.candidates[0].score, 87);
  assert.equal(result.candidates[0].state, 'ai_suggestion');
});

test('autenticação ausente e erros externos têm respostas seguras', async () => {
  await assert.rejects(createINaturalistClient().identify({}), { code: 'PROVIDER_AUTH_REQUIRED' });
  for (const status of [401, 403, 429, 500]) {
    const client = createGbifClient({ fetcher: async () => new Response('sensitive upstream details', { status }) });
    await assert.rejects(client.match({ scientificName: 'test' }), error => {
      assert.equal(error.status, 503);
      assert.ok(!error.message.includes('sensitive'));
      return true;
    });
  }
});

test('falha do GBIF preserva os candidatos visuais', async () => {
  const pipeline = createIdentificationPipeline({
    visualProvider: { identify: async () => ({ candidates: [{ scientificName: 'Testus ficticius' }] }) },
    taxonomyProvider: { match: async () => { throw new Error('offline'); } },
  });
  const result = await pipeline.identify({});
  assert.equal(result.candidates[0].taxonomy.state, 'unavailable');
});
