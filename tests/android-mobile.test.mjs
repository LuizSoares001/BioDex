import test from 'node:test';
import assert from 'node:assert/strict';
import { openMobile } from '../src/app/mobile.mjs';
import { biodexSpecies } from '../content/biodex-species.mjs';

function profile() {
  let record = { revision: 0, state: [] };
  const photos = new Map();
  const behavior = { candidates: [], failSave: false };
  async function call(action, args) {
    if (action === 'load') return structuredClone(record);
    if (action === 'identify') return { source: 'inaturalist', candidates: behavior.candidates };
    if (action === 'match') throw new Error('GBIF de teste indisponível');
    if (action === 'save') {
      assert.equal(args.revision, record.revision);
      if (behavior.failSave) throw new Error('armazenamento indisponível');
      if (args.photo) photos.set(args.photo.id, args.photo.jpeg);
      record = { state: structuredClone(args.state), revision: record.revision + 1 };
      return record.revision;
    }
    throw new Error('Ação inesperada ' + action);
  }
  return { open: () => openMobile(call, async () => 'imagem-sintetica'), behavior, photos };
}
const dex = '/api/biodex';

test('Android: quiz offline retoma pistas e XP do perfil após reabertura', async () => {
  const a = profile(), b = profile();
  let app = await a.open();
  const q = await app.request(dex + '/quiz', {});
  await app.request(dex + '/quiz/' + q.id + '/clue');
  app = await a.open();
  const resumed = await app.request(dex + '/quiz');
  assert.equal(resumed.id, q.id);
  assert.equal(resumed.clues.length, 2);
  const species = biodexSpecies.find(s => s.dexNumber === q.dexNumber);
  const answer = await app.request(dex + '/quiz/' + q.id + '/answer', { body: { option: species.name } });
  assert.equal(answer.entry.state, 'seen');
  assert.equal((await (await a.open()).request(dex)).xp, answer.earnedXp);
  assert.equal((await (await b.open()).request(dex)).xp, 0);
});

test('Android: captura sem candidatos, falha GBIF e gravação atômica após nova tentativa', async () => {
  const a = profile(), app = await a.open();
  const capture = () => app.request(dex + '/captures', { raw: 'sintetica' });
  assert.deepEqual((await capture()).candidates, []);
  assert.equal(a.photos.size, 0);
  a.behavior.candidates = [{ scientificName: 'Cereus jamacaru', rank: 'species', score: 80 }];
  const photo = await capture();
  assert.equal(photo.candidates[0].inBiodex, true);
  const confirm = () => app.request(dex + '/captures/' + photo.captureId + '/confirm', { body: { index: 0 } });
  a.behavior.failSave = true;
  await assert.rejects(confirm(), /armazenamento/);
  assert.equal((await app.request(dex)).xp, 0);
  a.behavior.failSave = false;
  assert.equal((await confirm()).result, 'registered');
  assert.equal(a.photos.size, 1);
  await assert.rejects(confirm());
  assert.equal((await (await a.open()).request(dex)).counts.registered, 1);
  a.behavior.candidates = [{ scientificName: 'Taxon syntheticus', rank: 'species', score: 20, externalId: 'teste' }];
  for (const expected of [5, 0]) {
    const outside = await capture();
    const result = await app.request(dex + '/captures/' + outside.captureId + '/confirm', { body: { index: 0 } });
    assert.equal(result.earnedXp, expected);
  }
  assert.equal(a.photos.size, 2);
});
