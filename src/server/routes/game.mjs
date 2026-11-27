import { IdentificationError } from '../../modules/identification/service.mjs';

export async function gameRoute({ request, path, game, readJson }) {
  if (path === '/api/game/sessions' && request.method === 'POST') return { status: 201, body: game.start() };
  const match = /^\/api\/game\/rounds\/([^/]+)\/(clue|guess)$/.exec(path);
  const known = path === '/api/game/rounds' || path === '/api/collection' || !!match;
  if (!known) return null;
  const sessionId = request.headers['x-biodex-session'];
  if (typeof sessionId !== 'string') throw new IdentificationError('SESSION_REQUIRED', 'Informe X-BioDex-Session.', 401);
  if (path === '/api/collection' && request.method === 'GET') return { status: 200, body: game.collection(sessionId) };
  if (path === '/api/game/rounds' && request.method === 'POST') return { status: 201, body: game.newRound(sessionId) };
  if (match && request.method === 'POST') {
    const body = match[2] === 'clue' ? game.clue(sessionId, match[1]) : game.guess(sessionId, match[1], await readJson(request));
    return { status: 200, body };
  }
  return { status: 405, body: { error: { code: 'METHOD_NOT_ALLOWED', message: 'Método não permitido.' } } };
}
