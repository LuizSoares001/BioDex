import { IdentificationError } from '../modules/identification/service.mjs';

export async function readBody(request, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > limit) throw new IdentificationError('BODY_TOO_LARGE', 'O corpo excede o tamanho permitido.', 413);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export async function readJson(request) {
  if ((request.headers['content-type'] ?? '').split(';')[0].trim() !== 'application/json') {
    throw new IdentificationError('JSON_REQUIRED', 'Envie application/json.', 415);
  }
  const bytes = await readBody(request, 16 * 1024);
  try {
    const value = JSON.parse(bytes.toString('utf8'));
    if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error();
    return value;
  } catch {
    throw new IdentificationError('INVALID_JSON', 'Informe um objeto JSON válido.', 400);
  }
}
