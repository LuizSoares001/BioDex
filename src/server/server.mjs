import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { identifyImage, IdentificationError, MAX_IMAGE_BYTES } from '../modules/identification/service.mjs';
import { createGbifClient } from './integrations/gbif/client.mjs';
import { createINaturalistClient } from './integrations/inaturalist/client.mjs';
import { createIdentificationPipeline } from '../modules/identification/pipeline.mjs';
import { matchTaxon } from '../modules/taxonomy/service.mjs';
import { createGame } from '../modules/learning/game.mjs';
import { nativePlants } from '../../content/plants-northeast.mjs';
import { gameRoute } from './routes/game.mjs';
import { readBody, readJson } from './body.mjs';
import { serveStatic } from './static.mjs';
import { createLocalStore } from '../../database/local-store.mjs';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

function json(response, status, payload) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(payload));
}

export function createServer({ provider, taxonomyProvider = createGbifClient(), catalog = nativePlants, store } = {}) {
  const game = createGame(catalog, { snapshot: store?.load(), persistent: !!store });
  const server = http.createServer(async (request, response) => {
    try {
      const path = new URL(request.url, 'http://localhost').pathname;
      if (await serveStatic(request, response, path)) return;
      if (path === '/api/health' && request.method === 'GET') {
        return json(response, 200, { status: 'ok', identification: provider ? 'configured' : 'not_configured' });
      }
      const gameResult = await gameRoute({ request, path, game, readJson });
      if (gameResult) {
        if (request.method === 'POST' && gameResult.status < 400) store?.save(game.snapshot());
        return json(response, gameResult.status, gameResult.body);
      }
      if (path === '/api/taxonomy' && request.method === 'POST') {
        return json(response, 200, await matchTaxon(await readJson(request), taxonomyProvider));
      }
      if (path === '/api/taxonomy' || path === '/api/game/sessions') {
        response.setHeader('Allow', 'POST');
        return json(response, 405, { error: { code: 'METHOD_NOT_ALLOWED', message: 'Método não permitido.' } });
      }
      if (path !== '/api/health' && path !== '/api/identification') {
        return json(response, 404, { error: { code: 'NOT_FOUND', message: 'Rota não encontrada.' } });
      }
      if (path !== '/api/identification' || request.method !== 'POST') {
        response.setHeader('Allow', path === '/api/health' ? 'GET' : 'POST');
        return json(response, 405, { error: { code: 'METHOD_NOT_ALLOWED', message: 'Método não permitido.' } });
      }
      const bytes = await readBody(request, MAX_IMAGE_BYTES);
      const mediaType = (request.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
      const result = await identifyImage({ bytes, mediaType }, provider);
      json(response, 200, result);
    } catch (error) {
      const known = error instanceof IdentificationError;
      json(response, known ? error.status : 500, { error: {
        code: known ? error.code : 'INTERNAL_ERROR',
        message: known ? error.message : 'Não foi possível processar a solicitação.',
      } });
    }
  });
  server.requestTimeout = 30_000;
  server.headersTimeout = 15_000;
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const envPath = fileURLToPath(new URL('../../.env.local', import.meta.url));
  if (existsSync(envPath)) process.loadEnvFile(envPath);
  // JWT temporário de usuário, fornecido só no ambiente local; nunca chave fixa no código.
  const token = process.env.INATURALIST_USER_JWT;
  const taxonomyProvider = createGbifClient();
  const provider = token ? createIdentificationPipeline({ visualProvider: createINaturalistClient({ token }), taxonomyProvider }) : undefined;
  const store = createLocalStore(fileURLToPath(new URL('../../database/local/progress.json', import.meta.url)));
  createServer({ provider, taxonomyProvider, store }).listen(3001, '127.0.0.1', () => {
    console.log('Backend local: http://127.0.0.1:3001');
  });
}
