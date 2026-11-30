// Modo DEMONSTRAÇÃO (porta 3002): identificador simulado, dados só em memória.
// Não chama o iNaturalist e não precisa de token. Serve para testar telas e fluxo sem gastar a API.
// Uso: node scripts/demo-server.mjs
// Cada foto enviada é "identificada" como a próxima espécie da fila abaixo.
import { createServer } from '../src/server/server.mjs';

const queue = [
  ['Pitangus sulphuratus', 'Bem-te-vi'], ['Cereus jamacaru', 'Mandacaru'], ['Ucides cordatus', 'Caranguejo-uçá'],
  ['Alouatta ululata', 'Guariba-da-caatinga'], ['Anacardium occidentale', 'Cajueiro'], ['Tropidurus hispidus', 'Calango'],
  ['Callithrix jacchus', 'Sagui-de-tufo-branco'], ['Rhinella diptycha', 'Sapo-cururu'], ['Tillandsia usneoides', 'Barba-de-velho'],
  ['Panthera onca', 'Onça-pintada'],
];
let next = 0;
const provider = {
  simulated: true,
  identify: async () => {
    const [name, common] = queue[next++ % queue.length];
    return { source: 'demo', candidates: [
      { scientificName: name, commonName: common, rank: 'species', score: 82, externalId: `demo-${next}` },
      { scientificName: 'Columbina talpacoti', commonName: 'Rolinha-roxa', rank: 'species', score: 9, externalId: 'demo-x1' },
      { scientificName: 'Tyrannidae', commonName: 'Tiranídeos', rank: 'family', score: 4, externalId: 'demo-x2' },
    ] };
  },
};

createServer({ provider, taxonomyProvider: { match: async () => ({ state: 'unavailable' }) } })
  .listen(3002, '127.0.0.1', () => console.log('Demonstração (identificação simulada): http://127.0.0.1:3002'));
