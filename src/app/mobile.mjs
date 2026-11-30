import { biodexSpecies } from '../../content/biodex-species.mjs';
import { createBiodex } from '../modules/collection/biodex.mjs';
import { createIdentificationPipeline } from '../modules/identification/pipeline.mjs';
import { normalizeMatch } from '../server/integrations/gbif/client.mjs';

function connectBridge() {
  const pending = new Map();
  let next = 0;
  window.bioDexReply = (id, ok, value) => {
    const callback = pending.get(id);
    pending.delete(id);
    if (callback) ok ? callback.resolve(value) : callback.reject(new Error(value));
  };
  return (action, payload = {}) => new Promise((resolve, reject) => {
    const id = ++next;
    pending.set(id, { resolve, reject });
    window.BioDexAndroid.call(id, action, JSON.stringify(payload));
  });
}

function encodePhoto(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao abrir foto.'));
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(blob);
  });
}

export async function openMobile(call = connectBridge(), encode = encodePhoto) {
  const initial = await call('load');
  let snapshot = initial.state;
  let revision = initial.revision;
  if (!snapshot[0]?.[1].album) {
    const game = createBiodex(biodexSpecies, {snapshot});
    if (!snapshot.length) game.start();
    await persist(game.snapshot());
  }
  let pendingPhoto;
  const taxonomyProvider = { async match({ scientificName, rank }) {
    const payload = await call('match', { name: scientificName, rank: rank?.toUpperCase() });
    return normalizeMatch(payload, scientificName, rank);
  }};
  const provider = createIdentificationPipeline({
    visualProvider: { identify: image => call('identify', { jpeg: image }) }, taxonomyProvider,
  });
  let queue = Promise.resolve();
  async function request(path, { body, raw } = {}) {
    if (path === '/api/health') return call('health');
    const game = createBiodex(biodexSpecies, { snapshot: JSON.parse(JSON.stringify(snapshot)), photos: { save: async () => {} } });
    const id = snapshot.length ? snapshot[0][0] : game.start().sessionId;
    if (path === '/api/biodex') return game.dex(id);
    let result, photo;
    if (path === '/api/biodex/captures') {
      pendingPhoto = null;
      const jpeg = await encode(raw);
      result = await game.capture(id, jpeg, provider);
      if (result.candidates.length) pendingPhoto = { jpeg, capture: game.snapshot()[0][1].captures[0] };
      return result;
    }
    const parts = path.split('/');
    if (parts[3] === 'album') result = game.album(id, body);
    else if (parts[3] === 'quiz') {
      if (!parts[4]) result = game.quiz(id, body);
      else if (parts[5] === 'clue') result = game.quizClue(id, parts[4]);
      else if (parts[5] === 'answer') result = game.quizAnswer(id, parts[4], body);
      else throw new Error('Ação de quiz desconhecida.');
    } else if (parts[3] === 'captures' && parts[5] === 'confirm' && pendingPhoto?.capture[0] === parts[4]) {
      const staged = game.snapshot();
      staged[0][1].captures.push(JSON.parse(JSON.stringify(pendingPhoto.capture)));
      const restored = createBiodex(biodexSpecies, { snapshot: staged });
      result = restored.confirm(id, parts[4], body);
      const committed = restored.snapshot();
      committed[0][1].captures = [];
      // Manter apenas imagens que passaram a fazer parte da coleção.
      if (result.result === 'registered' || (result.result === 'outside_biodex' && result.extra.count === 1)) {
        photo = { id: parts[4], jpeg: pendingPhoto.jpeg };
      }
      await persist(committed, photo);
      pendingPhoto = null;
      return result;
    } else throw new Error('Registro indisponível. Escolha a foto novamente.');
    await persist(game.snapshot());
    return result;
  }
  async function persist(next, photo) {
    if (snapshot[0]?.[1].tutorial && !next[0][1].tutorial) next[0][1].tutorial = snapshot[0][1].tutorial;
    revision = await call('save', { state: next, revision, photo });
    snapshot = next;
  }
  function enqueue(fn) {
    const operation = queue.then(fn);
    queue = operation.catch(() => {});
    return operation;
  }
  return {
    request(path, args) {
      return enqueue(() => request(path, args));
    },
    personal: initial.personal === true,
    discardPhoto: () => enqueue(() => { pendingPhoto = null; }),
    tutorial: snapshot[0][1].tutorial,
    saveTutorial: tutorial => enqueue(() => persist([[snapshot[0][0], { ...snapshot[0][1], tutorial }]])),
    copyCode: code => call('copyCode',{code}),
    openProfile: () => call('profile'),
    openConnection: () => call('connection'),
    async choosePhoto() {
      const jpeg = await call('choose');
      return jpeg ? new Blob([Uint8Array.from(atob(jpeg), character => character.charCodeAt(0))], { type: 'image/jpeg' }) : null;
    },
  };
}
