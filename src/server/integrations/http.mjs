import { IdentificationError } from '../../modules/identification/service.mjs';

export async function requestJson(fetcher, url, options = {}) {
  try {
    const response = await fetcher(url, { ...options, signal: AbortSignal.timeout(12_000), redirect: 'error' });
    if (!response.ok) {
      const code = response.status === 429 ? 'PROVIDER_RATE_LIMIT' : [401, 403].includes(response.status) ? 'PROVIDER_AUTH_REQUIRED' : 'PROVIDER_UNAVAILABLE';
      throw new IdentificationError(code, 'O serviço externo não pôde atender à consulta.', 503);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof IdentificationError) throw error;
    throw new IdentificationError('PROVIDER_UNAVAILABLE', 'Não foi possível consultar o serviço externo.', 503);
  }
}
