const ranks = {
  species: 'Espécie', subspecies: 'Subespécie', genus: 'Gênero', family: 'Família', subfamily: 'Subfamília',
  order: 'Ordem', class: 'Classe', phylum: 'Filo', kingdom: 'Reino', tribe: 'Tribo', hybrid: 'Híbrido',
  variety: 'Variedade', form: 'Forma', superfamily: 'Superfamília', complex: 'Complexo de espécies',
};

const groups = {
  Mammalia: 'Mamíferos', Aves: 'Aves', Amphibia: 'Anfíbios', Reptilia: 'Répteis', Insecta: 'Insetos',
  Arachnida: 'Aracnídeos', Actinopterygii: 'Peixes de nadadeiras raiadas', Mollusca: 'Moluscos',
  Animalia: 'Animais', Plantae: 'Plantas', Fungi: 'Fungos',
};
const traits = {
  Mammalia: 'As fêmeas desse grupo produzem leite para os filhotes.',
  Aves: 'As penas revestem o corpo dos animais desse grupo.',
  Insecta: 'Os adultos desse grupo têm três pares de pernas.',
  Arachnida: 'Os adultos desse grupo geralmente têm quatro pares de pernas.',
  Mollusca: 'São invertebrados de corpo mole. Em muitas espécies, uma concha protege o corpo.',
  Actinopterygii: 'Nesses peixes, raios sustentam as nadadeiras.',
};

export function describeCandidate(candidate, entry) {
  const rank = candidate.rank?.toLowerCase();
  const label = ranks[rank] ?? 'Táxon sugerido';
  const lineage = candidate.taxonomy?.state === 'matched' ? candidate.taxonomy.classification ?? [] : [];
  const parent = lineage.find(item => item.rank === 'FAMILY' && item.name !== candidate.scientificName);
  const taxonClass = lineage.find(item => item.rank === 'CLASS')?.name;
  const groupKey = Object.hasOwn(groups, taxonClass) ? taxonClass : candidate.iconicTaxon;
  const group = groups[groupKey];
  const details = [label, group, parent && `família ${parent.name}`].filter(Boolean);
  if (entry) return `${details.join(' · ')}. Habitat da ficha: ${entry.habitat}`;
  if (details.length > 1) return [details.join(' · ') + '.', traits[groupKey]].filter(Boolean).join(' ');
  if (rank === 'species') return `Espécie do gênero ${candidate.scientificName.split(/\s+/)[0]}, segundo a sugestão visual.`;
  if (rank === 'genus') return 'Sugestão no nível de gênero, que reúne espécies aparentadas.';
  if (rank === 'family') return 'Sugestão no nível de família, que reúne gêneros aparentados.';
  return rank && ranks[rank] ? `O serviço identificou o grupo no nível de ${label.toLocaleLowerCase('pt-BR')}.`
    : 'O serviço retornou este nome científico sem informar uma categoria taxonômica reconhecida.';
}
