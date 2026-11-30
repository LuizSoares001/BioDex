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

test('Android: tutorial e rodada compartilham a fila de gravação e retomam no perfil correto', async () => {
  const first = profile(), second = profile();
  const app = await first.open();
  const state = {step:'answer',descending:false};
  const [round] = await Promise.all([
    app.request(dex+'/quiz',{body:{speciesId:biodexSpecies.find(s=>s.dexNumber===37).id}}),
    app.saveTutorial(state),
  ]);
  await app.request(dex+'/quiz/'+round.id+'/clue');
  first.behavior.failSave = true;
  await assert.rejects(app.saveTutorial({step:'done'}),/armazenamento/);
  const restored = await first.open();
  assert.deepEqual(restored.tutorial,state);
  assert.equal((await restored.request(dex)).xp,0);
  assert.equal((await second.open()).tutorial,undefined);
});

for (const mode of ['escolha', 'sorteio']) {
  test(`Android: ${mode} percorre as 104 fichas, 416 pistas e os gabaritos`, async () => {
    const app = await profile().open();
    const choices = (await app.request(dex)).quizChoices;
    assert.deepEqual(new Set(choices.map(c => c.id)), new Set(biodexSpecies.map(s => s.id)));
    const visited = new Set();
    for (const choice of choices) {
      const body = mode === 'escolha' ? { speciesId: choice.id } : {};
      let round = await app.request(dex + '/quiz', { body });
      const target = biodexSpecies.find(s => s.dexNumber === round.dexNumber);
      if (mode === 'escolha') assert.equal(target.id, choice.id);
      assert.ok(!visited.has(target.id));
      visited.add(target.id);
      const expected = [target.curiosity, target.habitat, target.diet, target.defense];
      for (let i = 0; i < expected.length; i++) {
        assert.deepEqual(round.clues.map(c => c.text), expected.slice(0, i + 1), target.name);
        if (i < 3) round = await app.request(`${dex}/quiz/${round.id}/clue`);
      }
      assert.equal(round.silhouette, target.silhouette);
      assert.equal(new Set(round.options).size, 4);
      for (const option of round.options) {
        assert.equal(biodexSpecies.find(s => s.name === option)?.kingdom, target.kingdom);
      }
      assert.ok(round.options.includes(target.name));
      const wrong = round.options.find(s => s !== target.name);
      const answer = option => app.request(`${dex}/quiz/${round.id}/answer`, { body: { option } });
      const miss = await answer(wrong);
      assert.equal(miss.correct, false);
      assert.ok(!miss.quiz.options.includes(wrong));
      assert.ok(miss.quiz.options.includes(target.name));
      const hit = await answer(target.name);
      assert.equal(hit.correct, true);
      assert.equal(hit.entry.dexNumber, target.dexNumber);
    }
    const total = await app.request(dex);
    assert.equal(total.counts.seen, 104);
    await assert.rejects(app.request(dex + '/quiz'), { code: 'QUIZ_DONE' });
    await assert.rejects(app.request(dex + '/quiz', { body: { speciesId: 'ausente' } }));
    const repeat = await app.request(dex + '/quiz', { body: { speciesId: choices[0].id } });
    assert.equal(repeat.potentialXp, 0);
    const hit = await app.request(`${dex}/quiz/${repeat.id}/answer`, { body: { option: choices[0].name } });
    assert.equal(hit.totalXp, total.xp);
  });
}

test('Android: cada sugestão tem descrição compatível com seu nível mesmo sem GBIF', async () => {
  const a = profile();
  a.behavior.candidates = [
    { scientificName: 'Tamandua tetradactyla', rank: 'species' },
    { scientificName: 'Octopus vulgaris', rank: 'species', iconicTaxon: 'Mollusca' },
    { scientificName: 'Rhinella', rank: 'genus', iconicTaxon: 'Amphibia' },
    { scientificName: 'Felidae', rank: 'family' },
    { scientificName: 'Animalia' },
  ];
  const app = await a.open();
  const { candidates } = await app.request(dex + '/captures', { raw: 'sintética' });
  assert.deepEqual(candidates.map(c => c.inBiodex), [true, false, false, false, false]);
  assert.match(candidates[0].description, /sobe bem em árvores/);
  assert.match(candidates[1].description, /Moluscos/);
  assert.match(candidates[2].description, /Gênero.*Anfíbios/);
  assert.match(candidates[3].description, /família/);
  assert.match(candidates[4].description, /categoria taxonômica/);
});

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
