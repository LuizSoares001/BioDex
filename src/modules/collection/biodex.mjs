import { trails, albumCards, albumView, newAlbum, importAlbum } from './activities.mjs';
import { IdentificationError } from '../identification/service.mjs';
import { RARITY } from '../../../content/biodex-species.mjs';
import { describeCandidate } from '../identification/description.mjs';

const OUTSIDE_XP = 5; // Identificação fora do catálogo: pontos de incentivo, só na primeira vez por táxon.
const QUIZ_XP = 10;
const LEVEL_XP = 100;

const fail = (message, status = 400, code = 'BIODEX_ERROR') => { throw new IdentificationError(code, message, status); };

export function normalizeName(value) {
  return String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/×/g, ' ')
    .trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ');
}
const binomial = value => normalizeName(value).split(' ').slice(0, 2).join(' ');
const genus = value => normalizeName(value).split(' ')[0];

// Liga uma sugestão (iNaturalist e, se houver, nome aceito no GBIF) a uma espécie do catálogo.
export function createMatcher(catalog) {
  const exact = new Map();
  const byGenus = new Map();
  for (const species of catalog) {
    if (species.rank === 'genus') {
      byGenus.set(genus(species.scientificName), species);
      continue;
    }
    for (const name of [species.scientificName, ...species.synonyms]) {
      if (normalizeName(name).includes(' ')) exact.set(binomial(name), species);
    }
  }
  return candidate => {
    const rank = candidate.rank?.toLowerCase();
    if (!['species', 'subspecies', 'variety', 'form', 'hybrid', 'genus'].includes(rank)) return null;
    const names = [candidate.scientificName];
    if (candidate.taxonomy?.state === 'matched' && candidate.taxonomy.acceptedName) names.push(candidate.taxonomy.acceptedName);
    if (rank !== 'genus') {
      for (const name of names) if (exact.has(binomial(name))) return exact.get(binomial(name));
    }
    for (const name of names) if (byGenus.has(genus(name))) return byGenus.get(genus(name));
    return null;
  };
}

function emptyState() {
  return { album: newAlbum(), progress: {}, xp: 0, entries: new Map(), seen: new Map(), extras: new Map(), captures: new Map(), quiz: null };
}

export function createBiodex(catalog, { snapshot = [], photos } = {}) {
  const byId = new Map(catalog.map(species => [species.id, species]));
  const byName = new Map(catalog.map(species => [species.name, species]));
  function validRound(quiz) {
    const target = byId.get(quiz?.speciesId);
    return target && Array.isArray(quiz.options) && quiz.options.length === 4 && new Set(quiz.options).size === 4 &&
      quiz.options.includes(target.name) && quiz.options.every(name => byName.get(name)?.kingdom === target.kingdom) &&
      Array.isArray(quiz.wrongOptions) && quiz.wrongOptions.every(name => name !== target.name && quiz.options.includes(name)) &&
      Number.isInteger(quiz.clues) && quiz.clues >= 1 && quiz.clues <= 4;
  }
  const match = createMatcher(catalog);
  const sessions = new Map(snapshot.map(([id, value]) => [id, {
    album: value.album ?? newAlbum(), progress: value.progress ?? {},
    xp: value.xp,
    entries: new Map(value.entries.filter(([key]) => byId.has(key))),
    seen: new Map(value.seen.filter(([key]) => byId.has(key))),
    extras: new Map(value.extras),
    captures: new Map(value.captures),
    quiz: validRound(value.quiz) ? value.quiz : null,
  }]));

  function session(id) {
    const value = typeof id === 'string' ? sessions.get(id) : null;
    if (!value) fail('Sessão não encontrada.', 404, 'SESSION_NOT_FOUND');
    return value;
  }
  const level = xp => Math.floor(xp / LEVEL_XP) + 1;
  const photoUrl = id => `/api/biodex/photos/${id}`;

  function card(species) {
    return {
      id: species.id, dexNumber: species.dexNumber, name: species.name, scientificName: species.scientificName,
      group: species.group, groupLabel: species.groupLabel, kingdom: species.kingdom, rarity: species.rarity, rarityLabel: species.rarityLabel,
      silhouette: species.silhouette, where: species.where, habitat: species.habitat, diet: species.diet, defense: species.defense,
      curiosity: species.curiosity, safety: species.safety, exotic: species.exotic, institutions: species.institutions,
      references: species.references, review: species.review,
    };
  }
  function entryView(value, species) {
    const base = {
      dexNumber: species.dexNumber, quizSpeciesId: species.id, group: species.group, groupLabel: species.groupLabel, kingdom: species.kingdom,
      silhouette: species.silhouette, rarity: species.rarity, rarityLabel: species.rarityLabel,
    };
    const registered = value.entries.get(species.id);
    if (registered) return { ...base, state: 'registered', ...card(species), photoUrl: photoUrl(registered.photoId), registeredAt: registered.registeredAt };
    const seen = value.seen.get(species.id);
    if (seen) return { ...base, state: 'seen', name: species.name, where: species.where, institutions: species.institutions, seenAt: seen.seenAt };
    return { ...base, state: 'unknown' };
  }

  function quizView(quiz) {
    const species = byId.get(quiz.speciesId);
    const all = clues(species, quiz);
    return {
      id: quiz.id, dexNumber: species.dexNumber, silhouette: species.silhouette, groupLabel: species.groupLabel,
      rarity: species.rarity, rarityLabel: species.rarityLabel, clues: all.slice(0, quiz.clues), remainingClues: all.length - quiz.clues,
      options: quiz.options.filter(option => !quiz.wrongOptions.includes(option)), wrongAttempts: quiz.wrongOptions.length,
      potentialXp: valueOfRound(quiz),
    };
  }
  function clues(species, quiz) {
    const habitat = { label: 'Onde vive', text: species.habitat };
    const diet = { label: 'Alimentação', text: species.diet };
    const defense = { label: 'Defesa', text: species.defense };
    const feature = { label: 'Curiosidade', text: species.curiosity };
    return quiz.featureFirst ? [feature, habitat, diet, defense] : [habitat, diet, defense, feature];
  }
  const quizXp = quiz => Math.max(2, QUIZ_XP - 2 * (quiz.clues - 1) - 3 * quiz.wrongOptions.length);
  const valueOfRound = quiz => quiz.practice ? 0 : quizXp(quiz);

  const randomUUID = () => {
    if (globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID();
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
  };
  const randomInt = limit => Math.floor(Math.random() * limit);
  function pick(list) { return list[randomInt(list.length)]; }
  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) { const j = randomInt(i + 1); [copy[i], copy[j]] = [copy[j], copy[i]]; }
    return copy;
  }

  return {
    start() {
      const id = randomUUID();
      sessions.set(id, emptyState());
      return { sessionId: id };
    },

    dex(id) {
      const value = session(id);
      const entries = catalog.map(species => entryView(value, species));
      return {
        xp: value.xp, level: level(value.xp), levelXp: LEVEL_XP, xpInLevel: value.xp % LEVEL_XP,
        counts: { registered: value.entries.size, seen: value.seen.size, total: catalog.length },
        trails, progress: value.progress, album: albumView(value.album),
        entries, activeQuiz: value.quiz ? quizView(value.quiz) : null,
        quizChoices: catalog.map(({ id, name, kingdom }) => ({ id, name, kingdom })),
        extras: [...value.extras.values()].map(extra => ({ ...extra, photoUrl: photoUrl(extra.photoId) })),
        rarity: Object.fromEntries(Object.entries(RARITY).map(([key, { label, xp }]) => [key, { label, xp }])),
      };
    },

    // Chamado depois de identifyImage validar a imagem; o provedor devolve as sugestões do iNaturalist.
    async capture(id, image, provider) {
      const value = session(id);
      const result = await provider.identify(image);
      const captureId = randomUUID();
      await photos.save(captureId, image);
      const candidates = result.candidates.map((candidate, index) => {
        const species = match(candidate);
        return {
          index, scientificName: candidate.scientificName, commonName: candidate.commonName ?? null, rank: candidate.rank ?? null,
          score: candidate.score, externalId: candidate.externalId ?? null, acceptedName: candidate.taxonomy?.state === 'matched' ? candidate.taxonomy.acceptedName : null,
          speciesId: species?.id ?? null,
          description: describeCandidate(candidate, species),
        };
      });
      value.captures.set(captureId, { id: captureId, createdAt: new Date().toISOString(), candidates, resolved: false });
      return {
        captureId, photoUrl: photoUrl(captureId), source: result.source,
        candidates: candidates.map(({ speciesId, ...candidate }) => {
          const species = speciesId ? byId.get(speciesId) : null;
          return { ...candidate, inBiodex: !!species, dexNumber: species?.dexNumber ?? null, alreadyRegistered: !!species && value.entries.has(species.id) };
        }),
      };
    },

    confirm(id, captureId, { index } = {}) {
      const value = session(id);
      const capture = value.captures.get(captureId);
      if (!capture) fail('Registro de foto não encontrado.', 404);
      if (capture.resolved) fail('Esta foto já foi registrada.', 409);
      if (!Number.isInteger(index) || !capture.candidates[index]) fail('Escolha uma das sugestões da foto.');
      const candidate = capture.candidates[index];
      capture.resolved = true;
      capture.chosen = index;
      const species = candidate.speciesId ? byId.get(candidate.speciesId) : null;
      if (species) {
        if (value.entries.has(species.id)) {
          return { result: 'already_registered', earnedXp: 0, totalXp: value.xp, entry: entryView(value, species) };
        }
        const earnedXp = RARITY[species.rarity].xp;
        value.xp += earnedXp;
        value.entries.set(species.id, { photoId: captureId, registeredAt: new Date().toISOString(), identifiedAs: candidate.scientificName });
        return { result: 'registered', earnedXp, totalXp: value.xp, entry: entryView(value, species) };
      }
      const key = candidate.externalId ? `inat:${candidate.externalId}` : `name:${normalizeName(candidate.scientificName)}`;
      const previous = value.extras.get(key);
      const earnedXp = previous ? 0 : OUTSIDE_XP;
      value.xp += earnedXp;
      value.extras.set(key, {
        key, scientificName: candidate.scientificName, commonName: candidate.commonName, count: (previous?.count ?? 0) + 1,
        firstAt: previous?.firstAt ?? new Date().toISOString(), photoId: previous?.photoId ?? captureId,
      });
      return { result: 'outside_biodex', earnedXp, totalXp: value.xp, extra: { scientificName: candidate.scientificName, commonName: candidate.commonName, count: value.extras.get(key).count } };
    },

    hasPhoto(photoId) {
      for (const value of sessions.values()) if (value.captures.has(photoId)) return true;
      return false;
    },

    album(id, {number, code, join = false}) {
      const value = session(id);
      if (code !== undefined) {
        try { return importAlbum(value.album, code, join === true); }
        catch (error) { fail(error.message); }
      }
      const index = albumCards.indexOf(number);
      const species = catalog.find(item => item.dexNumber === number);
      if (index < 0 || !species || (!value.entries.has(species.id) && !value.seen.has(species.id))) fail('Descubra esta carta antes de contribuir.');
      value.album.members[value.album.member] |= 1 << index;
      return albumView(value.album);
    },

    quiz(id, { skip = false, speciesId, trail } = {}) {
      const value = session(id);
      if (trail !== undefined) {
        if (!Object.hasOwn(trails,trail)) fail('Trilha desconhecida.');
        const number = trails[trail].stops[value.progress[trail] || 0];
        speciesId = catalog.find(item => item.dexNumber === number)?.id;
        if (!speciesId) fail('Trilha concluída.');
      }
      if (speciesId !== undefined && !byId.has(speciesId)) fail('Espécie de quiz desconhecida.');
      if (value.quiz && !skip && (speciesId === undefined || trail === value.quiz.trail) && (speciesId === undefined || speciesId === value.quiz.speciesId)) return quizView(value.quiz);
      const pool = catalog.filter(species => !value.entries.has(species.id) && !value.seen.has(species.id) && species.id !== value.quiz?.speciesId);
      const fallback = catalog.filter(species => !value.entries.has(species.id) && !value.seen.has(species.id));
      const choices = pool.length ? pool : fallback;
      const species = byId.get(speciesId) ?? pick(choices);
      if (!species) { value.quiz = null; fail('Escolha uma espécie para jogar de novo.', 409, 'QUIZ_DONE'); }
      const sameGroup = catalog.filter(other => other.id !== species.id && other.group === species.group);
      const sameKingdom = catalog.filter(other => other.id !== species.id && other.kingdom === species.kingdom && other.group !== species.group);
      const distractors = shuffle(sameGroup).concat(shuffle(sameKingdom)).slice(0, 3).map(other => other.name);
      value.quiz = { id: randomUUID(), trail, speciesId: species.id, featureFirst: true,
        practice: value.entries.has(species.id) || value.seen.has(species.id),
        clues: 1, wrongOptions: [], options: shuffle([species.name, ...distractors]) };
      return quizView(value.quiz);
    },

    quizClue(id, quizId) {
      const value = session(id);
      if (value.quiz?.id !== quizId) fail('Quiz não encontrado.', 404);
      value.quiz.clues = Math.min(value.quiz.clues + 1, 4);
      return quizView(value.quiz);
    },

    quizAnswer(id, quizId, { option } = {}) {
      const value = session(id);
      const quiz = value.quiz;
      if (quiz?.id !== quizId) fail('Quiz não encontrado.', 404);
      if (typeof option !== 'string' || !quiz.options.includes(option) || quiz.wrongOptions.includes(option)) fail('Escolha uma das opções do quiz.');
      const species = byId.get(quiz.speciesId);
      if (option !== species.name) {
        quiz.wrongOptions.push(option);
        return { correct: false, quiz: quizView(quiz), totalXp: value.xp };
      }
      const earnedXp = value.entries.has(species.id) || value.seen.has(species.id) ? 0 : valueOfRound(quiz);
      value.xp += earnedXp;
      if (!value.entries.has(species.id) && !value.seen.has(species.id)) value.seen.set(species.id, { seenAt: new Date().toISOString() });
      if (quiz.trail && trails[quiz.trail]?.stops[value.progress[quiz.trail] || 0] === species.dexNumber)
        value.progress[quiz.trail] = (value.progress[quiz.trail] || 0) + 1;
      value.quiz = null;
      return { correct: true, trail: quiz.trail, earnedXp, totalXp: value.xp, entry: entryView(value, species) };
    },

    snapshot() {
      return [...sessions].map(([id, value]) => [id, {
        progress: value.progress, album: value.album, xp: value.xp, entries: [...value.entries], seen: [...value.seen], extras: [...value.extras], captures: [...value.captures], quiz: value.quiz,
      }]);
    },
  };
}
