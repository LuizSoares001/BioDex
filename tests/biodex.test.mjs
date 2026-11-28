import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { biodexSpecies } from '../content/biodex-species.mjs';
import { createBiodex, createMatcher, normalizeName } from '../src/modules/collection/biodex.mjs';
import { describeCandidate } from '../src/modules/identification/description.mjs';
import { createServer } from '../src/server/server.mjs';

test('catálogo BioDex: 104 espécies completas, lendárias com instituição e pistas sem o próprio nome', () => {
  assert.equal(biodexSpecies.length, 104);
  assert.equal(new Set(biodexSpecies.map(species => species.id)).size, 104);
  assert.deepEqual(biodexSpecies.map(species => species.dexNumber), biodexSpecies.map((_, index) => index + 1));
  const art = readFileSync(new URL('../src/app/silhouettes.js', import.meta.url), 'utf8');
  for (const species of biodexSpecies) {
    for (const field of ['name', 'scientificName', 'where', 'habitat', 'diet', 'defense', 'curiosity', 'silhouette']) {
      assert.ok(typeof species[field] === 'string' && species[field].trim(), `${species.name}: ${field}`);
    }
    assert.match(art, new RegExp(`\\b${species.silhouette}:`), `silhueta ${species.silhouette}`);
    if (species.rarity === 'lendario') assert.ok(species.institutions.length, `${species.name} sem instituição`);
    const clueText = normalizeName([species.habitat, species.diet, species.defense, species.curiosity].join(' '));
    assert.ok(!clueText.includes(normalizeName(species.name)), `${species.name}: pista revela o nome`);
  }
});

test('correspondência: nome aceito, sinônimo, gênero e GBIF; família não conta', () => {
  const match = createMatcher(biodexSpecies);
  assert.equal(match({ scientificName: 'Pitangus sulphuratus', rank: 'species' })?.name, 'Bem-te-vi');
  assert.equal(match({ scientificName: 'Lithobates catesbeianus', rank: 'species' })?.name, 'Rã-touro');
  assert.equal(match({ scientificName: 'Musa × paradisiaca', rank: 'hybrid' })?.name, 'Bananeira');
  assert.equal(match({ scientificName: 'Sphagnum palustre', rank: 'species' })?.name, 'Esfagno');
  assert.equal(match({ scientificName: 'Pilosocereus gounellei gounellei', rank: 'subspecies' })?.name, 'Xique-xique');
  assert.equal(match({ scientificName: 'Algo inexistente', rank: 'species', taxonomy: { state: 'matched', acceptedName: 'Bursera leptophloeos Mart.' } })?.name, 'Umburana-de-cambão');
  assert.equal(match({ scientificName: 'Tyrannidae', rank: 'family' }), null);
  assert.equal(match({ scientificName: 'Testus ficticius', rank: 'species' }), null);
  assert.equal(match({ scientificName: 'Callinectes sapidus', rank: 'species' }), null);
  assert.equal(match({ scientificName: 'Leptodactylus labyrinthicus', rank: 'species' }), null);
  assert.equal(match({ scientificName: 'Scinax', rank: 'genus' }), null);
  assert.equal(match({ scientificName: 'Sphagnum', rank: 'genus' })?.name, 'Esfagno');
});

test('descrição externa usa apenas a linhagem de uma correspondência exata', () => {
  const taxonomy = { state: 'matched', classification: [{ rank: 'CLASS', name: 'Mammalia' }, { rank: 'FAMILY', name: 'Felidae' }] };
  const candidate = { rank: 'genus', scientificName: 'Felis', taxonomy };
  assert.match(describeCandidate(candidate), /Gênero.*Mamíferos.*família Felidae.*leite/);
  taxonomy.state = 'ambiguous';
  assert.doesNotMatch(describeCandidate(candidate), /Mamíferos|Felidae|leite/);
});

test('retoma rodada 0.1.4 e substitui somente uma rodada cujo gabarito sumiu', () => {
  const initial = createBiodex(biodexSpecies);
  const { sessionId } = initial.start();
  const target = biodexSpecies[0];
  initial.quiz(sessionId, { speciesId: target.id });
  const snapshot = initial.snapshot();
  const state = snapshot[0][1];
  delete state.quiz.featureFirst;
  state.xp = 33;
  state.quiz.clues = 2;
  const restored = createBiodex(biodexSpecies, { snapshot }).quiz(sessionId);
  assert.deepEqual(restored.clues.map(c => c.text), [target.habitat, target.diet]);
  state.quiz.options[state.quiz.options.indexOf(target.name)] = 'Opção antiga';
  const fixed = createBiodex(biodexSpecies, { snapshot });
  const next = fixed.quiz(sessionId);
  assert.notEqual(next.id, restored.id);
  assert.ok(next.options.includes(biodexSpecies.find(s => s.dexNumber === next.dexNumber).name));
  assert.equal(fixed.dex(sessionId).xp, 33);
});

async function startServer(t, candidates) {
  const provider = { identify: async () => ({ source: 'test_double', candidates }) };
  const server = createServer({ provider, taxonomyProvider: { match: async () => ({ state: 'matched' }) } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const { sessionId } = await fetch(`${base}/api/biodex/sessions`, { method: 'POST' }).then(response => response.json());
  const headers = { 'X-BioDex-Session': sessionId, 'Content-Type': 'application/json' };
  return { base, headers };
}
const JPEG = Buffer.from([255, 216, 255, 224, 0, 16, 74, 70, 73, 70]);

test('fluxo HTTP: foto revela espécie da BioDex, fora do catálogo rende pontos, quiz marca como vista', async t => {
  const { base, headers } = await startServer(t, [
    { scientificName: 'Pitangus sulphuratus', commonName: 'Bem-te-vi', rank: 'species', score: 90, externalId: '1' },
    { scientificName: 'Testus ficticius', commonName: null, rank: 'species', score: 10, externalId: '2' },
  ]);
  const initial = await fetch(`${base}/api/biodex`, { headers }).then(response => response.json());
  assert.equal(initial.entries.length, 104);
  assert.ok(initial.entries.every(entry => entry.state === 'unknown' && !('name' in entry) && entry.silhouette));
  assert.equal((await fetch(`${base}/api/biodex`)).status, 401);

  const capture = await fetch(`${base}/api/biodex/captures`, { method: 'POST', headers: { ...headers, 'Content-Type': 'image/jpeg' }, body: JPEG });
  assert.equal(capture.status, 201);
  const captured = await capture.json();
  assert.equal(captured.candidates[0].inBiodex, true);
  assert.equal(captured.candidates[1].inBiodex, false);
  const photo = await fetch(`${base}${captured.photoUrl}`);
  assert.equal(photo.headers.get('content-type'), 'image/jpeg');
  assert.deepEqual(Buffer.from(await photo.arrayBuffer()), JPEG);

  const confirmed = await fetch(`${base}/api/biodex/captures/${captured.captureId}/confirm`, { method: 'POST', headers, body: JSON.stringify({ index: 0 }) }).then(response => response.json());
  assert.equal(confirmed.result, 'registered');
  assert.equal(confirmed.earnedXp, 10);
  assert.equal(confirmed.entry.name, 'Bem-te-vi');
  assert.equal(confirmed.entry.photoUrl, captured.photoUrl);
  const again = await fetch(`${base}/api/biodex/captures/${captured.captureId}/confirm`, { method: 'POST', headers, body: JSON.stringify({ index: 0 }) });
  assert.equal(again.status, 409);

  for (const expectedXp of [5, 0]) {
    const other = await fetch(`${base}/api/biodex/captures`, { method: 'POST', headers: { ...headers, 'Content-Type': 'image/jpeg' }, body: JPEG }).then(response => response.json());
    const outside = await fetch(`${base}/api/biodex/captures/${other.captureId}/confirm`, { method: 'POST', headers, body: JSON.stringify({ index: 1 }) }).then(response => response.json());
    assert.equal(outside.result, 'outside_biodex');
    assert.equal(outside.earnedXp, expectedXp);
  }

  let quiz = await fetch(`${base}/api/biodex/quiz`, { method: 'POST', headers, body: '{}' }).then(response => response.json());
  assert.equal(quiz.clues.length, 1);
  assert.equal(quiz.options.length, 4);
  quiz = await fetch(`${base}/api/biodex/quiz/${quiz.id}/clue`, { method: 'POST', headers }).then(response => response.json());
  assert.equal(quiz.clues.length, 2);
  const dexBefore = await fetch(`${base}/api/biodex`, { headers }).then(response => response.json());
  const target = biodexSpecies.find(species => species.dexNumber === quiz.dexNumber);
  assert.notEqual(target.name, 'Bem-te-vi');
  const wrong = quiz.options.find(option => option !== target.name);
  const miss = await fetch(`${base}/api/biodex/quiz/${quiz.id}/answer`, { method: 'POST', headers, body: JSON.stringify({ option: wrong }) }).then(response => response.json());
  assert.equal(miss.correct, false);
  assert.ok(!miss.quiz.options.includes(wrong));
  const hit = await fetch(`${base}/api/biodex/quiz/${quiz.id}/answer`, { method: 'POST', headers, body: JSON.stringify({ option: target.name }) }).then(response => response.json());
  assert.equal(hit.correct, true);
  assert.equal(hit.earnedXp, 10 - 2 - 3);
  assert.equal(hit.entry.state, 'seen');
  const dex = await fetch(`${base}/api/biodex`, { headers }).then(response => response.json());
  assert.equal(dex.xp, dexBefore.xp + 5);
  assert.deepEqual(dex.counts, { registered: 1, seen: 1, total: 104 });
  assert.equal(dex.extras.length, 1);
  assert.equal(dex.entries.find(entry => entry.dexNumber === target.dexNumber).name, target.name);
});

test('captura sem provedor configurado não envia nada e avisa', async t => {
  const server = createServer({});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const { sessionId } = await fetch(`${base}/api/biodex/sessions`, { method: 'POST' }).then(response => response.json());
  const response = await fetch(`${base}/api/biodex/captures`, { method: 'POST', headers: { 'X-BioDex-Session': sessionId, 'Content-Type': 'image/jpeg' }, body: JPEG });
  assert.equal(response.status, 503);
  assert.equal((await fetch(`${base}/api/biodex/photos/../../etc`)).status, 404);
});
