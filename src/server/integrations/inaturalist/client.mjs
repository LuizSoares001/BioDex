import { requestJson } from '../http.mjs';
import { IdentificationError } from '../../../modules/identification/service.mjs';

export function createINaturalistClient({ token, fetcher = fetch } = {}) {
  return {
    async identify({ bytes, mediaType }) {
      if (!token) throw new IdentificationError('PROVIDER_AUTH_REQUIRED', 'O iNaturalist exige autenticação autorizada do usuário.', 503);
      const form = new FormData();
      form.set('image', new Blob([bytes], { type: mediaType }), 'observation');
      form.set('source', 'visual');
      form.set('locale', 'pt-BR');
      form.set('limit', '5');
      form.set('fields', 'all');
      const payload = await requestJson(fetcher, 'https://api.inaturalist.org/v2/taxa/suggest', {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form,
      });
      if (!Array.isArray(payload.results)) throw new IdentificationError('INVALID_PROVIDER_RESPONSE', 'Resposta inesperada do iNaturalist.', 502);
      const candidates = payload.results.map(item => {
        if (!Number.isInteger(item.taxon?.id) || typeof item.taxon?.name !== 'string' || !Number.isFinite(item.score)) {
          throw new IdentificationError('INVALID_PROVIDER_RESPONSE', 'Sugestão inválida recebida do iNaturalist.', 502);
        }
        return {
          source: 'inaturalist', externalId: String(item.taxon.id), scientificName: item.taxon.name,
          commonName: item.taxon.preferred_common_name ?? null, rank: item.taxon.rank ?? null, iconicTaxon: item.taxon.iconic_taxon_name ?? null,
          score: item.score, sourceType: item.source_type, sourceDetails: item.source_details ?? null,
          url: `https://www.inaturalist.org/taxa/${item.taxon.id}`, state: 'ai_suggestion',
        };
      });
      return { candidates, source: 'inaturalist', queriedAt: new Date().toISOString() };
    },
  };
}
