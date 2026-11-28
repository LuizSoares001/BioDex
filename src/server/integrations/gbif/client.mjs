import { requestJson } from '../http.mjs';
import { IdentificationError } from '../../../modules/identification/service.mjs';

export const CHECKLIST_KEY = '7ddf754f-d193-4cc9-b351-99906754a03b';

export function createGbifClient({ fetcher = fetch } = {}) {
  return {
    async match({ scientificName, rank }) {
      const url = new URL('https://api.gbif.org/v2/species/match');
      url.searchParams.set('scientificName', scientificName);
      url.searchParams.set('checklistKey', CHECKLIST_KEY);
      if (rank) url.searchParams.set('taxonRank', rank.toUpperCase());
      const payload = await requestJson(fetcher, url);
      return normalizeMatch(payload, scientificName, rank);
    },
  };
}

export function normalizeMatch(payload, scientificName, rank) {
  if (!payload.diagnostics || typeof payload.diagnostics.matchType !== 'string') {
    throw new IdentificationError('INVALID_PROVIDER_RESPONSE', 'Resposta inesperada do GBIF.', 502);
  }
  const usage = payload.usage;
  const accepted = payload.acceptedUsage ?? usage;
  const exactRank = !rank || usage?.rank?.toLowerCase() === rank.toLowerCase();
  const state = !usage?.key || payload.diagnostics.matchType === 'NONE' ? 'not_found'
    : payload.diagnostics.matchType === 'EXACT' && exactRank && (!payload.synonym || payload.acceptedUsage?.key) ? 'matched' : 'ambiguous';
  return {
    source: 'gbif', checklistKey: CHECKLIST_KEY, requestedName: scientificName, state,
    matchedTaxonId: usage?.key == null ? null : String(usage.key),
    acceptedTaxonId: state === 'matched' && accepted?.key != null ? String(accepted.key) : null,
    acceptedName: state === 'matched' ? accepted?.name ?? null : null,
    rank: usage?.rank ?? null, synonym: payload.synonym ?? false,
    matchType: payload.diagnostics.matchType, confidence: payload.diagnostics.confidence ?? null,
    classification: state === 'matched' ? payload.classification ?? [] : [],
    queriedAt: new Date().toISOString(),
  };
}
