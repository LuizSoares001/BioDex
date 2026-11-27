import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createGame } from '../src/modules/learning/game.mjs';
import { createLocalStore } from '../database/local-store.mjs';
import { nativePlants as demoPlants } from '../content/plants-northeast.mjs';

test('reiniciar recupera rodada, coleção e XP sem repetir recompensa', t => {
  const directory = mkdtempSync(join(tmpdir(), 'biodex-test-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const store = createLocalStore(join(directory, 'progress.json'));
  const game = createGame(demoPlants);
  const { sessionId } = game.start();
  const round = game.newRound(sessionId);
  game.clue(sessionId, round.id);
  store.save(game.snapshot());
  const restored = createGame(demoPlants, { snapshot: store.load(), persistent: true });
  assert.equal(restored.newRound(sessionId).clues.length, 1);
  restored.guess(sessionId, round.id, { answer: 'Umbuzeiro', justification: 'Reconheci o fruto pelas pistas.' });
  store.save(restored.snapshot());
  const again = createGame(demoPlants, { snapshot: store.load(), persistent: true });
  assert.equal(again.collection(sessionId).storage, 'disk');
  assert.equal(again.collection(sessionId).xp, 20);
  assert.equal(again.collection(sessionId).entries.length, 1);
  assert.equal(again.guess(sessionId, round.id, { answer: 'Umbuzeiro', justification: 'Reconheci o fruto pelas pistas.' }).earnedXp, 0);
  assert.notEqual(again.newRound(sessionId).id, round.id);
});

