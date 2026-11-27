import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/modules/learning/game.mjs';
import { nativePlants as demoPlants } from '../content/plants-northeast.mjs';

const plant = { id: 'test', name: 'Planta de teste', scientificName: 'Testus ficticius', clues: ['Pista um', 'Pista dois'] };

test('rodada oculta resposta, revela pistas e desbloqueia sem duplicar XP', () => {
  const game = createGame([plant]);
  const { sessionId } = game.start();
  const round = game.newRound(sessionId);
  assert.equal(round.plant, undefined);
  assert.ok(!JSON.stringify(round).includes('Testus'));
  assert.equal(game.newRound(sessionId).id, round.id);
  assert.deepEqual(game.clue(sessionId, round.id).clues, ['Pista um']);
  const wrong = game.guess(sessionId, round.id, { answer: 'Outra planta', justification: 'Comparação das folhas.' });
  assert.equal(wrong.correct, false);
  assert.equal(wrong.plant, undefined);
  const right = game.guess(sessionId, round.id, { answer: ' TESTUS FICTICIUS ', justification: 'Comparação das folhas.' });
  assert.equal(right.state, 'unlocked');
  assert.equal(right.earnedXp, 20);
  assert.equal(game.guess(sessionId, round.id, { answer: plant.name, justification: 'Comparação das folhas.' }).earnedXp, 0);
  assert.equal(game.collection(sessionId).entries.length, 1);
  assert.equal(game.collection(sessionId).xp, 20);
  assert.throws(() => game.newRound(sessionId), { status: 409 });
  const other = game.start();
  assert.throws(() => game.clue(other.sessionId, round.id), { status: 404 });
  assert.throws(() => game.collection('missing'), { status: 404 });
});

test('catálogo completo gera todos os desbloqueios e progressão de nível', () => {
  const game = createGame(demoPlants);
  const { sessionId } = game.start();
  for (const plant of demoPlants) {
    const round = game.newRound(sessionId);
    game.guess(sessionId, round.id, { answer: plant.name, justification: 'As pistas permitem comparar as características.' });
  }
  const collection = game.collection(sessionId);
  assert.equal(collection.entries.length, demoPlants.length);
  assert.equal(collection.xp, demoPlants.length * 20);
  assert.equal(collection.level, Math.floor(demoPlants.length * 20 / 100) + 1);
  assert.throws(() => game.newRound(sessionId), { status: 409 });
});

test('justificativa pode ser omitida, vazia ou curta', () => {
  for (const justification of [undefined, '', 'ok']) {
    const game = createGame([plant]);
    const { sessionId } = game.start();
    const round = game.newRound(sessionId);
    const result = game.guess(sessionId, round.id, { answer: plant.name, justification });
    assert.equal(result.state, 'unlocked');
    assert.equal(game.collection(sessionId).entries[0].justification, justification ?? '');
  }
});

