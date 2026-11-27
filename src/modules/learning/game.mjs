import { randomUUID } from 'node:crypto';
import { IdentificationError } from '../identification/service.mjs';

function normalize(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
}

// Sessões privadas em memória para desenvolvimento local; reiniciar apaga o progresso.
export function createGame(catalog, { snapshot = [], persistent = false } = {}) {
  const sessions = new Map(snapshot.map(([id, value]) => [id, {
    ...value, collection: new Map(value.collection), rounds: new Map(value.rounds.map(([key, round]) => [key, { ...round, plant: catalog.find(plant => plant.id === round.plantId) }]).filter(([, round]) => round.plant)),
  }]));
  const storage = persistent ? 'disk' : 'memory';
  function speciesCard(plant) {
    const { id, name, scientificName, family, habitat, regionalContext, description, taxonomicNote, nativeRegion, nativeStatus, illustration, source } = plant;
    return { id, name, scientificName, family, habitat, regionalContext, description, taxonomicNote, nativeRegion, nativeStatus, illustration, source, dexNumber: catalog.indexOf(plant) + 1 };
  }
  const fail = (message, status = 400) => { throw new IdentificationError('GAME_ERROR', message, status); };
  function session(id) {
    const value = sessions.get(id);
    if (!value) fail('Sessão não encontrada.', 404);
    return value;
  }
  function view(round) {
    return {
      id: round.id, state: round.unlocked ? 'unlocked' : 'hidden',
      clues: round.plant.clues.slice(0, round.clues), remainingClues: round.plant.clues.length - round.clues,
      attempts: round.attempts, ...(round.unlocked ? { plant: speciesCard(round.plant), identificationState: 'educational_answer' } : {}),
    };
  }
  function roundFor(value, id) {
    const round = value.rounds.get(id);
    if (!round) fail('Rodada não encontrada.', 404);
    return round;
  }
  return {
    start() {
      const id = randomUUID();
      sessions.set(id, { xp: 0, rounds: new Map(), collection: new Map() });
      return { sessionId: id, storage, demo: true };
    },
    newRound(id) {
      const value = session(id);
      const active = [...value.rounds.values()].find(round => !round.unlocked);
      if (active) return view(active);
      const plant = catalog.find(item => !value.collection.has(item.id));
      if (!plant) fail('Todas as plantas deste catálogo foram desbloqueadas.', 409);
      const round = { id: randomUUID(), plant, clues: 0, attempts: 0, unlocked: false };
      value.rounds.set(round.id, round);
      return view(round);
    },
    clue(id, roundId) {
      const round = roundFor(session(id), roundId);
      if (!round.unlocked) round.clues = Math.min(round.clues + 1, round.plant.clues.length);
      return view(round);
    },
    guess(id, roundId, { answer, justification = '' } = {}) {
      if (typeof answer !== 'string' || !answer.trim() || answer.length > 200 || typeof justification !== 'string' || justification.length > 2000) {
        fail('Informe sua hipótese. A justificativa é opcional e aceita até 2000 caracteres.');
      }
      const value = session(id);
      const round = roundFor(value, roundId);
      if (round.unlocked) return { ...view(round), earnedXp: 0, totalXp: value.xp };
      round.attempts += 1;
      const correct = [round.plant.name, round.plant.scientificName, ...(round.plant.aliases ?? [])].some(name => normalize(name) === normalize(answer));
      if (!correct) return { ...view(round), correct: false, earnedXp: 0, totalXp: value.xp };
      round.unlocked = true;
      const earnedXp = 20; // Recompensa da atividade; não mede certeza científica.
      value.xp += earnedXp;
      value.collection.set(round.plant.id, { ...view(round).plant, justification: justification.trim(), unlockedAt: new Date().toISOString() });
      return { ...view(round), correct: true, earnedXp, totalXp: value.xp };
    },
    collection(id) {
      const value = session(id);
      const entries = [...value.collection.values()].filter(entry => catalog.some(plant => plant.id === entry.id)).map(entry => ({ ...entry, ...speciesCard(catalog.find(plant => plant.id === entry.id)) }));
      return { entries, archivedCount: value.collection.size - entries.length, xp: value.xp, level: Math.floor(value.xp / 100) + 1, totalPlants: catalog.length, storage, demo: true };
    },
    snapshot() {
      return [...sessions].map(([id, value]) => [id, { xp: value.xp, collection: [...value.collection], rounds: [...value.rounds].map(([key, round]) => {
        const { plant, ...state } = round;
        return [key, { ...state, plantId: plant.id }];
      }) }]);
    },
  };
}
