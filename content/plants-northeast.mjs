// Textos originais resumidos a partir das referências de cada ficha.
// Recorte: nativa em parte do Nordeste; não implica endemismo ou presença em todos os estados.
const reviewedOn = '2026-11-26';
const records = [
  {
    id: 'spondias-tuberosa', name: 'Umbuzeiro', scientificName: 'Spondias tuberosa', family: 'Anacardiaceae', aliases: ['umbu', 'imbu', 'imbuzeiro'], illustration: 'tree',
    habitat: 'Caatinga e ambientes do semiárido.', regionalContext: 'Ocorrência natural do Maranhão à Paraíba e em direção ao norte de Minas Gerais; não é exclusivo do Nordeste.',
    description: 'Árvore frutífera do semiárido. Suas raízes apresentam estruturas de reserva que ajudam a enfrentar a estação seca.',
    clues: ['Sou uma árvore frutífera do semiárido.', 'Tenho estruturas de reserva nas raízes que ajudam durante a seca.', 'Meu fruto é o umbu; meu nome também pode começar com imbu.'],
    references: [{ title: 'Revisão taxonômica de Spondias — estudo original', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4547026/', supports: 'Identidade, distribuição nativa e características.' }],
  },
  {
    id: 'cereus-jamacaru', name: 'Mandacaru', scientificName: 'Cereus jamacaru', family: 'Cactaceae', aliases: ['jamacaru'], illustration: 'cactus',
    habitat: 'Caatinga.', regionalContext: 'Espécie brasileira com ampla distribuição natural no Nordeste, documentada também no Pico do Jabre, Paraíba.',
    description: 'Cacto de porte elevado, com ramos eretos e suculentos. A forma dos ramos e as estruturas reprodutivas ajudam a diferenciá-lo de outros cactos.',
    clues: ['Sou um cacto, não uma árvore de folhas largas.', 'Meus ramos verdes e suculentos crescem para cima.', 'Meu nome popular é mandacaru e também sou chamado de jamacaru.'],
    references: [{ title: 'Flora do Pico do Jabre, Paraíba: Cactaceae — levantamento botânico', url: 'https://www.scielo.br/j/abb/a/5qXjnDmMFsYtmKDGVw4h9Sq/?lang=pt', supports: 'Ocorrência natural no Nordeste e morfologia.' }],
  },
  {
    id: 'copernicia-prunifera', name: 'Carnaúba', scientificName: 'Copernicia prunifera', family: 'Arecaceae', aliases: ['carnaubeira', 'carnaíba'], illustration: 'fan-palm',
    habitat: 'Palmeirais, incluindo baixadas e várzeas do Nordeste.', regionalContext: 'Palmeira nativa do Nordeste; populações naturais estudadas no Piauí.',
    description: 'Palmeira de folhas em leque. O pó cerífero das folhas é a matéria-prima da cera de carnaúba.',
    clues: ['Sou uma palmeira com folhas em forma de leque.', 'Minhas folhas fornecem um pó usado na obtenção de uma cera.', 'Essa cera leva meu nome: cera de carnaúba.'],
    references: [
      { title: 'UFERSA — estudo em população natural de carnaúba no Piauí', url: 'https://periodicos.ufersa.edu.br/index.php/caatinga/article/view/2839', supports: 'Origem regional e cera foliar.' },
      { title: 'Fitotério da USP — plantas notáveis, ficha carnaúba', url: 'https://biologiavegetal.com.br/wp-content/uploads/2020/07/00070_plantas_notaveis_no_fitoterio_do_departamento_de_botanica_da_universidade_de_sao_paulo_intistuto_de_biociencias_usp.pdf', supports: 'Folhas em leque e ambientes.' },
    ],
  },
  {
    id: 'anacardium-occidentale', name: 'Cajueiro', scientificName: 'Anacardium occidentale', family: 'Anacardiaceae', aliases: ['caju'], illustration: 'tree',
    habitat: 'Vegetação costeira e outros ambientes; também amplamente cultivado.', regionalContext: 'Nativo do Brasil, com história de dispersão do litoral nordestino para o semiárido. Cultivo, sozinho, não comprova origem nativa.',
    description: 'A parte carnosa chamada de caju é um pedúnculo desenvolvido. A castanha corresponde ao fruto verdadeiro.',
    clues: ['Sou uma árvore associada a uma castanha bastante conhecida.', 'A parte carnosa e colorida ligada à castanha é um pedúnculo desenvolvido.', 'Meu nome vem de caju; sou o cajueiro.'],
    references: [
      { title: 'Embrapa — contexto e história do agroecossistema do caju', url: 'https://apct.sede.embrapa.br/cct/pt_BR/article/download/26382/14243/125762', supports: 'Contexto de origem e dispersão regional.' },
      { title: 'Embrapa — publicação sobre o cajueiro', url: 'https://www.infoteca.cnptia.embrapa.br/bitstream/doc/384261/1/fd520001.pdf', supports: 'Nome científico, fruto e pedúnculo.' },
    ],
  },
  {
    id: 'syagrus-coronata', name: 'Licuri', scientificName: 'Syagrus coronata', family: 'Arecaceae', aliases: ['ouricuri', 'licurizeiro'], illustration: 'palm',
    habitat: 'Semiárido, com destaque para a Caatinga.', regionalContext: 'Palmeira nativa do semiárido; o extrativismo do licuri faz parte da sociobiodiversidade baiana.',
    description: 'Palmeira produtora de pequenos cocos. Seus frutos têm importância para comunidades humanas e para a fauna.',
    clues: ['Sou uma palmeira nativa do semiárido.', 'Produzo pequenos cocos e tenho importância para comunidades da Bahia.', 'Sou conhecido como licuri ou ouricuri.'],
    references: [
      { title: 'UFPR — estudo sobre Syagrus coronata e seus frutos', url: 'https://revistas.ufpr.br/made/article/view/68852', supports: 'Identidade, origem e importância socioambiental.' },
      { title: 'Governo da Bahia — licuri nativo da Caatinga', url: 'https://www.ba.gov.br/sdr/noticias/2022-08-17/licuri-da-agricultura-familiar-da-bahia-e-exportado-para-china', supports: 'Origem regional e extrativismo.' },
    ],
  },
  {
    id: 'cenostigma-pyramidale', name: 'Catingueira', scientificName: 'Cenostigma pyramidale', family: 'Fabaceae', aliases: ['catingueira-verdadeira', 'Poincianella pyramidalis', 'Caesalpinia pyramidalis'], illustration: 'flower-tree',
    habitat: 'Caatinga.', regionalContext: 'Ocorrência nativa documentada em vários estados nordestinos, incluindo Alagoas, Bahia, Ceará, Pernambuco e Piauí.',
    description: 'Arbusto ou árvore da família das leguminosas. Pode perder folhas na estação seca; espécies parecidas exigem comparação cuidadosa.',
    clues: ['Pertenço à família Fabaceae e posso crescer como arbusto ou árvore.', 'Sou uma planta característica da Caatinga.', 'Meu nome lembra o bioma e sou chamada de catingueira-verdadeira.'],
    references: [
      { title: 'Embrapa Semiárido — Catingueira-verdadeira, 2023', url: 'https://www.infoteca.cnptia.embrapa.br/handle/doc/1154218?locale=pt_BR', supports: 'Origem, identidade e ocorrência regional.' },
      { title: 'JBRJ — monografia de Cenostigma', url: 'https://monografiasfloradobrasil.jbrj.gov.br/cenostigma.pdf', supports: 'Taxonomia, distribuição e espécies semelhantes.' },
    ],
  },
  {
    id: 'mimosa-tenuiflora', name: 'Jurema-preta', scientificName: 'Mimosa tenuiflora', family: 'Fabaceae', aliases: ['jurema preta', 'Mimosa hostilis'], illustration: 'tree',
    habitat: 'Caatinga e Cerrado.', regionalContext: 'Nativa, com registros botânicos em Piauí, Ceará, Rio Grande do Norte, Paraíba, Pernambuco, Bahia e Alagoas.',
    description: 'Árvore pioneira de ambientes secos. É uma das espécies presentes na regeneração de áreas de Caatinga.',
    clues: ['Sou uma espécie pioneira nativa da Caatinga.', 'Meu gênero botânico é Mimosa.', 'Meu nome popular combina jurema com a palavra preta.'],
    references: [
      { title: 'JBRJ — Catálogo de plantas e fungos do Brasil, volume 2, p. 1070', url: 'https://www.gov.br/jbrj/pt-br/centrais-de-conteudo/publicacoes/plantas_fungos_vol2.pdf', supports: 'Origem nativa, família e ocorrência regional.' },
      { title: 'Estudo original sobre crescimento de Mimosa tenuiflora', url: 'https://www.scielo.br/j/cerne/a/k3bt4bX3ybRngRfvxMHjrGG/abstract/?goto=previous&lang=pt', supports: 'Caráter pioneiro e ocorrência na Caatinga.' },
    ],
  },
  {
    id: 'bromelia-laciniosa', name: 'Macambira', scientificName: 'Bromelia laciniosa', family: 'Bromeliaceae', aliases: ['macambira-de-folha'], illustration: 'rosette',
    habitat: 'Caatinga.', regionalContext: 'Espécie nativa registrada em levantamentos ambientais de Pernambuco e em estudos botânicos do Nordeste.',
    description: 'Bromélia terrestre com folhas compridas em roseta e margens espinhosas. O nome macambira também é aplicado a outras espécies.',
    clues: ['Sou uma bromélia terrestre da Caatinga.', 'Minhas folhas compridas formam uma roseta e têm margens espinhosas.', 'Nesta ficha, macambira é a espécie Bromelia laciniosa.'],
    references: [
      { title: 'CPRH de Pernambuco — levantamento com origem das espécies', url: 'https://www2.cprh.pe.gov.br/wp-content/uploads/2022/09/RAS-CTR-Itaparica.pdf', supports: 'Origem nativa e ocorrência em Pernambuco.' },
      { title: 'Revista Macambira — estudo taxonômico, 2021', url: 'https://revista.lapprudes.net/RM/article/download/563/446/2021', supports: 'Morfologia e ambiguidade do nome popular.' },
    ],
  },
  {
    id: 'paubrasilia-echinata', name: 'Pau-brasil', scientificName: 'Paubrasilia echinata', family: 'Fabaceae', aliases: ['pau brasil', 'ibirapitanga', 'Caesalpinia echinata'], illustration: 'flower-tree',
    habitat: 'Mata Atlântica, incluindo formações costeiras.', regionalContext: 'Nativo, com ocorrência confirmada em Alagoas, Bahia, Paraíba, Pernambuco, Rio Grande do Norte e Sergipe.',
    description: 'Árvore da Mata Atlântica com grande importância histórica. A distribuição natural inclui parte do Nordeste e do Sudeste.',
    clues: ['Sou uma árvore da Mata Atlântica, não uma espécie exclusiva da Caatinga.', 'Tenho importância na história econômica do período colonial brasileiro.', 'Meu nome popular é pau-brasil.'],
    references: [{ title: 'JBRJ — Paubrasilia echinata, Flora do Brasil', url: 'https://floradobrasil2020.jbrj.gov.br/FB602728', supports: 'Taxonomia, origem nativa e estados de ocorrência.' }, { title: 'CNCFlora — ficha de Paubrasilia echinata', url: 'https://cncflora.jbrj.gov.br/taxon/602728', supports: 'Contexto histórico e distribuição natural.' }],
  },
  {
    id: 'commiphora-leptophloeos', name: 'Umburana-de-cambão', scientificName: 'Commiphora leptophloeos', family: 'Burseraceae', aliases: ['imburana-de-cambão', 'umburana de cambão', 'imburana de cambão', 'umburana-de-espinho'], illustration: 'tree',
    taxonomicNote: 'Nome utilizado pela fonte Embrapa. Na consulta de 26/11/2026, o GBIF/COL XR associou este nome ao aceito Bursera leptophloeos. As referências de cada classificação são preservadas.',
    habitat: 'Caatinga e outras formações secas.', regionalContext: 'Incluída na obra sobre espécies nativas de valor econômico da região Nordeste, publicada pelo MMA e Embrapa.',
    description: 'Árvore cuja casca fina se desprende em lâminas, expondo partes esverdeadas do tronco. Não confundir com a umburana-de-cheiro, que pertence a outro gênero.',
    clues: ['Sou uma árvore de ambientes secos, da família Burseraceae.', 'Minha casca fina se solta em lâminas e pode expor um tronco esverdeado.', 'Sou a umburana-de-cambão, diferente da umburana-de-cheiro.'],
    references: [{ title: 'MMA / Embrapa — Umburana-de-cambão, Plantas para o futuro: Nordeste', url: 'https://www.infoteca.cnptia.embrapa.br/handle/doc/1103454', supports: 'Origem regional, identidade e características da casca.' }],
  },
  {
    id: 'hancornia-speciosa', name: 'Mangabeira', scientificName: 'Hancornia speciosa', family: 'Apocynaceae', aliases: ['mangaba'], illustration: 'tree',
    habitat: 'Restingas, tabuleiros e áreas de Cerrado e transição.', regionalContext: 'Populações nativas documentadas em estados nordestinos, incluindo Bahia, Maranhão, Alagoas, Paraíba, Pernambuco e Piauí.',
    description: 'Frutífera nativa com populações em ambientes arenosos e formações abertas. É a planta produtora da mangaba.',
    clues: ['Sou uma frutífera nativa encontrada também em restingas e tabuleiros.', 'Meu nome científico é Hancornia speciosa.', 'Produzo a mangaba: sou a mangabeira.'],
    references: [{ title: 'Embrapa — estudo com procedências nativas de mangabeiras', url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/995941/1/CPAFAP2014BPD84Mangabeira1105.pdf', supports: 'Identidade, distribuição natural e ambientes.' }],
  },
  {
    id: 'eugenia-uniflora', name: 'Pitangueira', scientificName: 'Eugenia uniflora', family: 'Myrtaceae', aliases: ['pitanga'], illustration: 'tree',
    habitat: 'Mata Atlântica e outras formações, incluindo restingas.', regionalContext: 'Ocorrência nativa confirmada na Bahia; também ocorre naturalmente em outras regiões do Brasil.',
    description: 'Arbusto ou árvore de frutos com sulcos longitudinais. A pitanga muda de cor durante o amadurecimento.',
    clues: ['Sou uma frutífera da família Myrtaceae.', 'Meus frutos apresentam sulcos que lembram pequenos gomos.', 'Produzo pitangas e meu nome é pitangueira.'],
    references: [
      { title: 'JBRJ — Eugenia uniflora, Lista da Flora do Brasil', url: 'https://floradobrasil2015.jbrj.gov.br/FB10560', supports: 'Origem nativa e ocorrência confirmada na Bahia.' },
      { title: 'Fundação Zoobotânica do RS — ficha botânica da pitangueira', url: 'https://saude.rs.gov.br/upload/arquivos/carga20190154/17115411-e-book-plantas-medicinais.pdf', supports: 'Descrição dos frutos e distribuição.' },
    ],
  },
];

export const nativePlants = records.map((plant, index) => ({
  ...plant, dexNumber: index + 1, nativeRegion: 'Nordeste do Brasil', nativeStatus: 'native',
  source: {
    url: plant.references[0].url, references: plant.references, consultedOn: reviewedOn,
    scope: 'Referências para origem nativa, ocorrência regional e conteúdo botânico; não comprovam a identificação de uma foto.',
    contentLicense: 'Textos originais do BioDex; licença de distribuição pendente de decisão da dupla. Fontes conservam seus direitos.',
    reviewer: null, reviewState: 'pending',
  },
}));
