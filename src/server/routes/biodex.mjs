import { IdentificationError, identifyImage, MAX_IMAGE_BYTES } from '../../modules/identification/service.mjs';
import { isPhotoId } from '../../modules/collection/photo-store.mjs';

const ROUTES = [
  ['POST', /^\/api\/biodex\/sessions$/, 'start'],
  ['GET', /^\/api\/biodex$/, 'dex'],
  ['POST', /^\/api\/biodex\/album$/, 'album'],
  ['POST', /^\/api\/biodex\/captures$/, 'capture'],
  ['POST', /^\/api\/biodex\/captures\/([^/]+)\/confirm$/, 'confirm'],
  ['GET', /^\/api\/biodex\/photos\/([^/]+)$/, 'photo'],
  ['POST', /^\/api\/biodex\/quiz$/, 'quiz'],
  ['POST', /^\/api\/biodex\/quiz\/([^/]+)\/clue$/, 'clue'],
  ['POST', /^\/api\/biodex\/quiz\/([^/]+)\/answer$/, 'answer'],
];

// Devolve { status, body } para JSON, { status, photo } para imagem, ou null se a rota não for da BioDex.
export async function biodexRoute({ request, path, biodex, provider, photos, readBody, readJson }) {
  if (!path.startsWith('/api/biodex')) return null;
  const route = ROUTES.find(([, pattern]) => pattern.test(path));
  if (!route) return { status: 404, body: { error: { code: 'NOT_FOUND', message: 'Rota não encontrada.' } } };
  const [method, pattern, name] = route;
  if (request.method !== method) return { status: 405, allow: method, body: { error: { code: 'METHOD_NOT_ALLOWED', message: 'Método não permitido.' } } };
  const param = pattern.exec(path)[1];

  if (name === 'start') return { status: 201, body: biodex.start() };
  if (name === 'photo') {
    // A foto é acessada por um identificador aleatório e longo, porque <img> não envia o cabeçalho da sessão.
    const photo = isPhotoId(param) && biodex.hasPhoto(param) ? await photos.read(param) : null;
    if (!photo) return { status: 404, body: { error: { code: 'NOT_FOUND', message: 'Foto não encontrada.' } } };
    return { status: 200, photo };
  }

  const sessionId = request.headers['x-biodex-session'];
  if (typeof sessionId !== 'string') throw new IdentificationError('SESSION_REQUIRED', 'Informe X-BioDex-Session.', 401);
  if (name === 'dex') return { status: 200, body: biodex.dex(sessionId) };
  if (name === 'album') return { status: 200, body: biodex.album(sessionId, await readJson(request)) };
  if (name === 'capture') {
    biodex.dex(sessionId); // valida a sessão antes de enviar a foto a um serviço externo
    const bytes = await readBody(request, MAX_IMAGE_BYTES);
    const mediaType = (request.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
    const capturer = provider && { identify: image => biodex.capture(sessionId, image, provider) };
    return { status: 201, body: await identifyImage({ bytes, mediaType }, capturer) };
  }
  if (name === 'confirm') return { status: 200, body: biodex.confirm(sessionId, param, await readJson(request)) };
  if (name === 'quiz') return { status: 200, body: biodex.quiz(sessionId, await readJson(request)) };
  if (name === 'clue') return { status: 200, body: biodex.quizClue(sessionId, param) };
  return { status: 200, body: biodex.quizAnswer(sessionId, param, await readJson(request)) };
}
