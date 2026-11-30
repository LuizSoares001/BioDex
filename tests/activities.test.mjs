import test from 'node:test';
import assert from 'node:assert/strict';
import {createBiodex} from '../src/modules/collection/biodex.mjs';
import {biodexSpecies as catalog} from '../content/biodex-species.mjs';
import {albumCards} from '../src/modules/collection/activities.mjs';

test('Duas coleções completam juntas a página, inclusive após reabrir e repetir códigos', () => {
  let game = createBiodex(catalog);
  const alice = game.start().sessionId, bob = game.start().sessionId;
  const invite = game.dex(alice).album.code;
  assert.equal(game.album(bob,{code:invite}).confirm,true);
  game.album(bob,{code:invite,join:true});
  for (const [index,number] of albumCards.entries()) {
    const owner = index % 2 ? bob : alice;
    const species = catalog.find(s=>s.dexNumber===number);
    assert.throws(()=>game.album(owner,{number}));
    const round = game.quiz(owner,{speciesId:species.id});
    game.quizAnswer(owner,round.id,{option:species.name});
    game.album(owner,{number}); game.album(owner,{number});
  }
  game = createBiodex(catalog,{snapshot:game.snapshot()});
  const code = game.dex(bob).album.code;
  game.album(alice,{code});game.album(alice,{code});
  const combined = game.dex(alice).album;
  assert.deepEqual(combined.cards,albumCards);
  assert.equal(Object.keys(combined.members).length,2);
  assert.deepEqual(game.album(bob,{code:combined.code}).cards,albumCards);
  assert.equal(game.dex(bob).counts.seen,2);
  assert.throws(()=>game.album(bob,{code:'inválido'}));
});
test('Trilha persiste parada e recompensa juntas, inclusive se a carta já foi descoberta', () => {
  let game=createBiodex(catalog);
  const id=game.start().sessionId;
  const ordinary=game.quiz(id,{speciesId:'tamandua-tetradactyla'});
  game.quizAnswer(id,ordinary.id,{option:'Tamanduá-mirim'});
  const round=game.quiz(id,{trail:'caatinga'});
  const miss=game.quizAnswer(id,round.id,{option:round.options.find(name=>name!=='Tamanduá-mirim')});
  assert.equal(miss.correct,false);
  game=createBiodex(catalog,{snapshot:game.snapshot()});
  assert.equal(game.quiz(id,{trail:'caatinga'}).id,round.id);
  assert.equal(game.quizAnswer(id,round.id,{option:'Tamanduá-mirim'}).earnedXp,0);
  assert.equal(game.dex(id).progress.caatinga,1);
  assert.throws(()=>game.quizAnswer(id,round.id,{option:'Tamanduá-mirim'}));
});
