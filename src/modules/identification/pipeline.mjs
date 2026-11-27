import { matchTaxon } from '../taxonomy/service.mjs';

export function createIdentificationPipeline({ visualProvider, taxonomyProvider }) {
  return {
    async identify(image) {
      // identifyImage é chamado pelo servidor antes deste adaptador.
      const result = await visualProvider.identify(image);
      const candidates = [];
      for (const candidate of result.candidates) {
        try {
          const taxonomy = await matchTaxon(candidate, taxonomyProvider);
          candidates.push({ ...candidate, taxonomy });
        } catch {
          // Preservar a sugestão original quando o enriquecimento falhar.
          candidates.push({ ...candidate, taxonomy: { source: 'gbif', state: 'unavailable' } });
        }
      }
      return { ...result, candidates };
    },
  };
}
