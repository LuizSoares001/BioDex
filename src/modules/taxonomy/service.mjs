import { IdentificationError } from '../identification/service.mjs';

export async function matchTaxon(query, client) {
  if (typeof query?.scientificName !== 'string' || !query.scientificName.trim() || query.scientificName.length > 200) {
    throw new IdentificationError('INVALID_NAME', 'Informe um nome científico com até 200 caracteres.', 400);
  }
  if (query.rank !== undefined && (typeof query.rank !== 'string' || !/^[a-z]{1,30}$/i.test(query.rank))) {
    throw new IdentificationError('INVALID_RANK', 'Informe um nível taxonômico válido.', 400);
  }
  return client.match({ scientificName: query.scientificName.trim(), rank: query.rank });
}
