import test from 'node:test';
import assert from 'node:assert/strict';
import { nativePlants } from '../content/plants-northeast.mjs';
import { createGame } from '../src/modules/learning/game.mjs';

test('catálogo regional tem fichas únicas, pistas, fontes e origem explícita', () => {
  assert.equal(nativePlants.length, 12);
  assert.equal(new Set(nativePlants.map(plant => plant.id)).size, nativePlants.length);
  for (const [i, plant] of nativePlants.entries()) {
    assert.equal(plant.dexNumber, i + 1);
    assert.equal(plant.nativeStatus, 'native');
    assert.equal(plant.nativeRegion, 'Nordeste do Brasil');
    assert.ok(plant.family && plant.habitat && plant.regionalContext && plant.description);
    assert.equal(plant.clues.length, 3);
    assert.ok(plant.references.length > 0);
    assert.equal(plant.source.reviewState, 'pending');
    for (const reference of plant.references) assert.equal(new URL(reference.url).protocol, 'https:');
  }
  // Estrutura e declarações são verificadas aqui; evidências botânicas estão nas fontes das fichas.
  assert.ok(!nativePlants.some(plant => ['Mangifera indica', 'Cocos nucifera', 'Helianthus annuus'].includes(plant.scientificName)));
});

test('troca de catálogo preserva histórico e XP sem contar espécies antigas como nativas', () => {
  const oldPlant = { id: 'old', name: 'Antiga', scientificName: 'Testus antiquus', clues: ['teste'] };
  const original = createGame([oldPlant]);
  const { sessionId } = original.start();
  const round = original.newRound(sessionId);
  original.guess(sessionId, round.id, { answer: 'Antiga' });
  const migrated = createGame(nativePlants, { snapshot: original.snapshot() });
  assert.equal(migrated.collection(sessionId).xp, 20);
  assert.equal(migrated.collection(sessionId).archivedCount, 1);
  assert.equal(migrated.collection(sessionId).entries.length, 0);
  assert.equal(migrated.snapshot()[0][1].collection.length, 1);
  const next = migrated.newRound(sessionId);
  assert.equal(next.plant, undefined);
  const correct = migrated.guess(sessionId, next.id, { answer: nativePlants[0].name });
  assert.equal(correct.plant.nativeStatus, 'native');
  assert.equal(correct.plant.family, 'Anacardiaceae');
  assert.equal(migrated.collection(sessionId).entries[0].dexNumber, 1);
  assert.equal(migrated.collection(sessionId).xp, 40);
});
