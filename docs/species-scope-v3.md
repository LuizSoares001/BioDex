# BioDex — escopo de espécies v3: fichas descritivas

> Versão de 30/11/2026. Substitui a v2 (`species-scope-v2.md`, mantida como histórico) como referência de conteúdo. A v2 continua valendo para os critérios de escolha, as fontes das instituições, as lendárias pendentes e as decisões em aberto.

## O que mudou da v2 para a v3

- **Descrições completas.** A v2 listava as 104 espécies com nome, raridade e onde encontrar. A v3 traz, para cada espécie, a ficha que aparece no jogo: habitat, alimentação, defesa, curiosidade e alertas de segurança.
- **Gerada a partir do catálogo do jogo.** O texto vem de `content/biodex-species.mjs` (e, para algumas plantas, de `content/plants-northeast.mjs`), na mesma ordem e com o mesmo número da coleção. Se o catálogo mudar, este documento deve ser gerado de novo numa v4.
- **Nenhuma espécie entrou ou saiu.** A lista, as raridades e as instituições das lendárias são as mesmas da v2.

> **Revisão pendente.** As fichas são texto-rascunho escrito com apoio de IA. Cada uma precisa de revisão humana, com fonte e revisor, antes de ser publicada. Os textos também viram pistas do quiz, por isso nenhum campo cita o nome da própria espécie.

## Resumo

**104 espécies** (69 animais e 35 plantas).

| Raridade | XP | Quantas |
|---|---|---|
| Comum | 10 | 37 |
| Incomum | 25 | 28 |
| Raro | 60 | 28 |
| ⭐ Lendário | 150 | 11 |

**Legenda dos campos:** *Onde encontrar* é a dica para o jogador; *Habitat* é o ambiente natural; *Alimentação*, *Defesa* e *Curiosidade* são as pistas do quiz; *Segurança* aparece só quando há risco, tráfico, defeso ou ameaça; *Exótica* marca espécies que vieram de fora e vivem soltas na região.

## Animais

### Vida aquática (14)

#### Nº 001 — Caranguejo-uçá

*Ucides cordatus* · Comum

- **Outros nomes:** uçá, caranguejo
- **Onde encontrar:** Mangues; também vendido em feiras e barracas de praia.
- **Habitat:** Manguezais, em tocas fundas cavadas na lama entre as raízes.
- **Alimentação:** Folhas caídas do mangue e restos orgânicos do chão lamacento.
- **Defesa:** Carapaça dura, garras fortes e fuga rápida para a toca.
- **Curiosidade:** Na época da reprodução sai das tocas em massa, a chamada "andada"; nesse período a captura é proibida (defeso).
- **Silhueta:** `src/app/art/silhueta-001.webp`

#### Nº 002 — Siri

*Callinectes danae* · Comum

- **Outros nomes:** siri-azul
- **Onde encontrar:** Estuários, praias e feiras do litoral.
- **Habitat:** Estuários, mangues e praias de fundo arenoso.
- **Alimentação:** Peixes pequenos, moluscos, outros crustáceos e restos de animais.
- **Defesa:** Garras afiadas e nado rápido.
- **Curiosidade:** O último par de patas é achatado como um remo, por isso nada muito melhor que os caranguejos.
- **Silhueta:** `src/app/art/silhueta-002.webp`

#### Nº 003 — Aratu

*Goniopsis cruentata* · Comum

- **Onde encontrar:** Raízes e troncos do mangue, na maré baixa.
- **Habitat:** Raízes e troncos do mangue, mais acima da lama.
- **Alimentação:** Onívoro: folhas, algas, pequenos animais e até outros caranguejos.
- **Defesa:** Corre e escala as raízes com muita agilidade.
- **Curiosidade:** Tem o corpo vermelho-arroxeado e as patas manchadas; vive mais nas raízes do que em tocas.
- **Silhueta:** `src/app/art/silhueta-003.webp`

#### Nº 004 — Chama-maré

*Leptuca leptodactyla* · Comum

- **Sinônimos científicos:** *Uca leptodactyla*
- **Onde encontrar:** Lama e areia do mangue na maré baixa.
- **Habitat:** Lama e areia de mangues e estuários, em pequenas tocas.
- **Alimentação:** Separa microalgas e matéria orgânica dos grãos de areia e lama.
- **Defesa:** Volta correndo para a toca ao menor movimento.
- **Curiosidade:** O macho tem uma garra enorme que balança no ar para atrair fêmeas, como se acenasse para a maré.
- **Silhueta:** `src/app/art/silhueta-004.webp`

#### Nº 005 — Ostra-do-mangue

*Crassostrea rhizophorae* · Comum

- **Outros nomes:** ostra
- **Onde encontrar:** Raízes do mangue e cultivos em estuários.
- **Habitat:** Presa às raízes do mangue-vermelho e a pedras que ficam expostas na maré baixa.
- **Alimentação:** Filtra a água e retém o plâncton.
- **Defesa:** Duas conchas que se fecham com força.
- **Curiosidade:** Uma das duas partes da concha fica colada à raiz do mangue. A outra se abre enquanto o animal filtra a água.
- **Silhueta:** `src/app/art/silhueta-005.webp`

#### Nº 006 — Sururu

*Mytella strigata* · Comum

- **Sinônimos científicos:** *Mytella charruana*
- **Onde encontrar:** Lagoas costeiras e estuários; prato típico de Alagoas.
- **Habitat:** Lama de lagoas costeiras e estuários, em grandes bancos.
- **Alimentação:** Filtra plâncton e partículas da água.
- **Defesa:** Concha fechada e vida em bancos densos.
- **Curiosidade:** Vira caldo e petisco tradicionais na Lagoa Mundaú, em Maceió.
- **Silhueta:** `src/app/art/silhueta-006.webp`

#### Nº 007 — Baiacu

*Sphoeroides testudineus* · Comum

- **Onde encontrar:** Estuários e mangues, em águas rasas.
- **Habitat:** Estuários, mangues e águas rasas da costa.
- **Alimentação:** Pequenos crustáceos, moluscos e outros invertebrados.
- **Defesa:** Infla o corpo engolindo água e tem uma toxina poderosa nos órgãos.
- **Curiosidade:** A toxina pode matar quem come o peixe; por isso não deve ser consumido.
- **Segurança:** Venenoso se ingerido. Não consumir.
- **Silhueta:** `src/app/art/silhueta-007.webp`

#### Nº 008 — Lagosta-vermelha

*Panulirus argus* · Incomum

- **Outros nomes:** lagosta
- **Onde encontrar:** Feiras e jangadas do litoral cearense.
- **Habitat:** Fundos rochosos e recifes da plataforma continental.
- **Alimentação:** Moluscos, crustáceos, ouriços e restos orgânicos, que procura à noite.
- **Defesa:** Antenas longas e espinhosas e fuga para trás com batidas da cauda.
- **Curiosidade:** Não tem garras grandes. A pesca tem período de defeso para proteger a reprodução.
- **Silhueta:** `src/app/art/silhueta-008.webp`

#### Nº 009 — Guaiamum

*Cardisoma guanhumi* · Raro

- **Outros nomes:** guaiamu, caranguejo-azul
- **Onde encontrar:** Tocas no apicum, a faixa de areia entre o mangue e a terra firme.
- **Habitat:** Apicuns e restingas, na transição entre o mangue e a terra firme.
- **Alimentação:** Folhas, frutos, flores e restos orgânicos.
- **Defesa:** Uma garra bem maior que a outra e tocas profundas.
- **Curiosidade:** É um dos caranguejos mais ameaçados do Brasil por causa da captura e da destruição dos apicuns.
- **Segurança:** Espécie ameaçada: observe sem capturar.
- **Silhueta:** `src/app/art/silhueta-009.webp`

#### Nº 010 — Polvo

*Octopus insularis* · Raro

- **Onde encontrar:** Piscinas naturais e recifes na maré baixa.
- **Habitat:** Recifes e piscinas naturais de águas rasas.
- **Alimentação:** Caranguejos, moluscos e peixes pequenos.
- **Defesa:** Muda de cor e de textura, solta tinta e se espreme em frestas.
- **Curiosidade:** Foi descrito como espécie nova em 2008, a partir de animais de ilhas e do litoral do Nordeste brasileiro.
- **Silhueta:** `src/app/art/silhueta-010.webp`

#### Nº 011 — Caravela

*Physalia physalis* · Raro

- **Outros nomes:** caravela-portuguesa
- **Onde encontrar:** Encalhada na areia depois de ventos fortes.
- **Habitat:** Superfície do mar aberto; o vento a empurra até as praias.
- **Alimentação:** Peixes pequenos e larvas presos nos tentáculos.
- **Defesa:** Tentáculos longos com células que injetam uma toxina muito dolorosa.
- **Curiosidade:** Não é uma água-viva: é uma colônia de organismos que vivem juntos, cada um com uma função.
- **Segurança:** Queima mesmo encalhada. Não toque.
- **Silhueta:** `src/app/art/silhueta-011.webp`

#### Nº 012 — Coral-cérebro

*Mussismilia harttii* · Raro

- **Onde encontrar:** Recifes e piscinas naturais rasas.
- **Habitat:** Recifes costeiros rasos do Nordeste e da Bahia.
- **Alimentação:** Algas microscópicas que vivem no seu tecido fazem fotossíntese e o alimentam; à noite também captura plâncton.
- **Defesa:** Esqueleto de calcário e minúsculos tentáculos urticantes.
- **Curiosidade:** Só existe no Brasil. As colônias levam décadas para crescer, por isso não se deve pisar nos recifes.
- **Segurança:** Não pise nem quebre os corais.
- **Silhueta:** `src/app/art/silhueta-012.webp`

#### Nº 013 — Cavalo-marinho

*Hippocampus reidi* · Raro

- **Onde encontrar:** Estuários e mangues; há passeios de observação.
- **Habitat:** Estuários e mangues, enrolado pela cauda em raízes e algas.
- **Alimentação:** Pequenos crustáceos, sugados pelo focinho em forma de tubo.
- **Defesa:** Camuflagem: muda de cor e fica imóvel.
- **Curiosidade:** Quem carrega os ovos é o macho, numa bolsa na barriga, até os filhotes nascerem.
- **Silhueta:** `src/app/art/silhueta-013.webp`

#### Nº 014 — Tubarão-lixa

*Ginglymostoma cirratum* · ⭐ Lendário

- **Onde encontrar:** Oceanário de Aracaju (Tamar) e Tamar Praia do Forte.
- **Habitat:** Recifes e fundos rasos de areia e pedra.
- **Alimentação:** Polvos, crustáceos, ouriços e peixes, que suga de dentro das tocas.
- **Defesa:** Pele grossa e áspera como lixa e grande porte.
- **Curiosidade:** Passa o dia descansando no fundo e caça à noite; consegue respirar parado, bombeando água pelas brânquias.
- **Onde registrar (lendária):** Oceanário de Aracaju (Projeto Tamar) (Aracaju, SE); Projeto Tamar Praia do Forte (Mata de São João, BA)
- **Silhueta:** `src/app/art/silhueta-014.webp`

### Aves (15)

#### Nº 015 — Bem-te-vi

*Pitangus sulphuratus* · Comum

- **Onde encontrar:** Cidades, praças e quintais.
- **Habitat:** Cidades, praças, quintais e beiras de rios.
- **Alimentação:** Insetos, frutos, pequenos peixes e até lagartixas.
- **Defesa:** Enfrenta aves bem maiores para defender o ninho.
- **Curiosidade:** O nome popular imita o canto. Tem peito amarelo e uma faixa branca sobre os olhos.
- **Silhueta:** `src/app/art/silhueta-015.webp`

#### Nº 016 — Rolinha-picui

*Columbina picui* · Comum

- **Outros nomes:** rolinha-branca, rolinha
- **Onde encontrar:** Quintais e terrenos do sertão e do litoral.
- **Habitat:** Áreas abertas, quintais e caatinga.
- **Alimentação:** Sementes catadas no chão.
- **Defesa:** Voo rápido e baixo e plumagem discreta.
- **Curiosidade:** Mostra manchas brancas nas asas e na cauda quando voa.
- **Silhueta:** `src/app/art/silhueta-016.webp`

#### Nº 017 — Canário-da-terra

*Sicalis flaveola* · Comum

- **Outros nomes:** canário
- **Onde encontrar:** Gramados, praças e quintais.
- **Habitat:** Campos, gramados e quintais.
- **Alimentação:** Sementes de capim e pequenos insetos.
- **Defesa:** Vive em bandos e se esconde em arbustos.
- **Curiosidade:** O macho é amarelo-vivo e canta muito; por isso é vítima de tráfico e de brigas ilegais.
- **Segurança:** Ave muito traficada: não compre sem origem legal.
- **Silhueta:** `src/app/art/silhueta-017.webp`

#### Nº 018 — Anu-branco

*Guira guira* · Comum

- **Outros nomes:** anu, gralha
- **Onde encontrar:** Campos e beiras de estrada, em bandos.
- **Habitat:** Campos, pastos e beiras de estrada.
- **Alimentação:** Insetos, aranhas, pequenos lagartos e sapos.
- **Defesa:** Vive em bandos barulhentos que vigiam juntos.
- **Curiosidade:** Várias fêmeas podem pôr ovos no mesmo ninho, que o grupo cuida em conjunto.
- **Silhueta:** `src/app/art/silhueta-018.webp`

#### Nº 019 — Urubu-de-cabeça-preta

*Coragyps atratus* · Comum

- **Outros nomes:** urubu
- **Onde encontrar:** Cidades, lixões e céu aberto.
- **Habitat:** Cidades, lixões e áreas abertas.
- **Alimentação:** Carcaças e restos de animais.
- **Defesa:** Vomita o conteúdo do estômago para afastar ameaças.
- **Curiosidade:** Ao comer carne em decomposição, ajuda a limpar o ambiente e a reduzir doenças.
- **Silhueta:** `src/app/art/silhueta-019.webp`

#### Nº 020 — Garça-branca-grande

*Ardea alba* · Comum

- **Outros nomes:** garça
- **Onde encontrar:** Lagoas, açudes e mangues.
- **Habitat:** Lagoas, açudes, rios e mangues.
- **Alimentação:** Peixes, sapos e crustáceos fisgados com o bico.
- **Defesa:** Pescoço ágil para bicar e voo rápido ao ser ameaçada.
- **Curiosidade:** Fica imóvel na água e ataca com um golpe certeiro do pescoço.
- **Silhueta:** `src/app/art/silhueta-020.webp`

#### Nº 021 — Galo-de-campina

*Paroaria dominicana* · Incomum

- **Outros nomes:** cardeal-do-nordeste, cabeça-vermelha
- **Onde encontrar:** Caatinga e áreas abertas do semiárido.
- **Habitat:** Caatinga e áreas abertas do semiárido.
- **Alimentação:** Sementes, frutos e insetos.
- **Defesa:** Vive em casais e foge para galhos espinhosos.
- **Curiosidade:** A plumagem vermelha cobre a cabeça e a garganta. O dorso é cinza e a barriga é clara.
- **Segurança:** Ave muito traficada: não compre sem origem legal.
- **Silhueta:** `src/app/art/silhueta-021.webp`

#### Nº 022 — Corrupião

*Icterus jamacaii* · Incomum

- **Outros nomes:** sofrê, concriz
- **Onde encontrar:** Caatinga e matas secas.
- **Habitat:** Caatinga e matas secas.
- **Alimentação:** Frutos, néctar e insetos.
- **Defesa:** Faz ninho fechado e às vezes ocupa ninhos de outras aves.
- **Curiosidade:** Tem plumagem laranja e preta e um canto muito melodioso.
- **Segurança:** Ave muito traficada: não compre sem origem legal.
- **Silhueta:** `src/app/art/silhueta-022.webp`

#### Nº 023 — Asa-branca

*Patagioenas picazuro* · Incomum

- **Outros nomes:** pombão, pomba-asa-branca
- **Onde encontrar:** Caatinga, campos e bordas de mata.
- **Habitat:** Caatinga, campos e bordas de mata.
- **Alimentação:** Sementes e frutos.
- **Defesa:** Voo forte e rápido.
- **Curiosidade:** É a pomba da canção de Luiz Gonzaga que fala da seca no sertão.
- **Silhueta:** `src/app/art/silhueta-023.webp`

#### Nº 024 — Carcará

*Caracara plancus* · Incomum

- **Outros nomes:** caracará
- **Onde encontrar:** Áreas abertas, caatinga e beiras de estrada.
- **Habitat:** Áreas abertas, caatinga e beiras de estrada.
- **Alimentação:** Come de tudo: insetos, pequenos animais e carcaças.
- **Defesa:** Bico e garras fortes.
- **Curiosidade:** Anda bastante pelo chão e é tema de uma canção famosa de João do Vale.
- **Silhueta:** `src/app/art/silhueta-024.webp`

#### Nº 025 — Periquito-da-caatinga

*Eupsittula cactorum* · Incomum

- **Outros nomes:** jandaia, periquito
- **Sinônimos científicos:** *Aratinga cactorum*
- **Onde encontrar:** Caatinga e bordas de cidades do sertão.
- **Habitat:** Caatinga e bordas de cidades do sertão.
- **Alimentação:** Sementes, frutos e flores, inclusive de cactos.
- **Defesa:** Bandos barulhentos que dão o alarme.
- **Curiosidade:** O nome científico lembra os cactos do sertão.
- **Silhueta:** `src/app/art/silhueta-025.webp`

#### Nº 026 — Coruja-buraqueira

*Athene cunicularia* · Incomum

- **Outros nomes:** coruja
- **Onde encontrar:** Campos, terrenos e campi universitários.
- **Habitat:** Campos, terrenos baldios e campi.
- **Alimentação:** Insetos, pequenos roedores e lagartos.
- **Defesa:** Dentro da toca, solta um chiado que lembra uma cobra.
- **Curiosidade:** Vive em tocas no chão e fica ativa também durante o dia.
- **Silhueta:** `src/app/art/silhueta-026.webp`

#### Nº 027 — Seriema

*Cariama cristata* · Raro

- **Onde encontrar:** Caatinga e cerrado; canto alto ao amanhecer.
- **Habitat:** Caatinga e cerrado, em áreas abertas.
- **Alimentação:** Insetos, lagartos, cobras e pequenos roedores.
- **Defesa:** Corre muito rápido e bate as presas contra o chão.
- **Curiosidade:** Prefere correr a voar, e seu canto alto se ouve de muito longe.
- **Silhueta:** `src/app/art/silhueta-027.webp`

#### Nº 028 — Urubu-rei

*Sarcoramphus papa* · ⭐ Lendário

- **Onde encontrar:** Zoológico Sargento Prata (Fortaleza).
- **Habitat:** Florestas e matas; plana muito alto.
- **Alimentação:** Carcaças; o bico forte abre couros que outros urubus não conseguem.
- **Defesa:** Grande porte e bico poderoso.
- **Curiosidade:** Tem a cabeça colorida de laranja e roxo. Outros urubus esperam que ele abra a carcaça.
- **Onde registrar (lendária):** Zoológico Municipal Sargento Prata (Fortaleza, CE)
- **Silhueta:** `src/app/art/silhueta-028.webp`

#### Nº 029 — Harpia

*Harpia harpyja* · ⭐ Lendário

- **Outros nomes:** gavião-real
- **Onde encontrar:** Parque Estadual de Dois Irmãos (Recife).
- **Habitat:** Florestas altas e preservadas; no Nordeste, no sul da Bahia.
- **Alimentação:** Preguiças e macacos capturados nas copas das árvores.
- **Defesa:** Garras enormes e muita força.
- **Curiosidade:** É uma das maiores águias do mundo e precisa de grandes áreas de floresta para viver.
- **Onde registrar (lendária):** Parque Estadual de Dois Irmãos (Recife, PE)
- **Silhueta:** `src/app/art/silhueta-029.webp`

### Mamíferos (16)

#### Nº 030 — Sagui-de-tufo-branco

*Callithrix jacchus* · Comum

- **Outros nomes:** sagui, soim, mico
- **Onde encontrar:** Praças, matas e quintais arborizados.
- **Habitat:** Matas, parques e quintais arborizados.
- **Alimentação:** Frutos, insetos, ovos e a goma das árvores, que raspa com os dentes.
- **Defesa:** Agilidade nos galhos; o grupo avisa do perigo.
- **Curiosidade:** É um pequeno primata. Os tufos de pelos brancos crescem em volta das orelhas.
- **Segurança:** Não alimente: pode morder e transmitir doenças.
- **Silhueta:** `src/app/art/silhueta-030.webp`

#### Nº 031 — Gambá-de-orelha-branca

*Didelphis albiventris* · Comum

- **Outros nomes:** gambá, timbu, saruê, cassaco
- **Onde encontrar:** Quintais e forros de casas, à noite.
- **Habitat:** Matas, quintais e forros de casas.
- **Alimentação:** Come de tudo: frutos, insetos, ovos, pequenos animais e restos.
- **Defesa:** Finge-se de morto e solta um cheiro forte.
- **Curiosidade:** É marsupial: os filhotes crescem numa bolsa na barriga da mãe.
- **Silhueta:** `src/app/art/silhueta-031.webp`

#### Nº 032 — Morcego-frugívoro

*Artibeus lituratus* · Incomum

- **Outros nomes:** morcego
- **Onde encontrar:** Árvores frutíferas urbanas, à noite.
- **Habitat:** Áreas arborizadas, inclusive em cidades.
- **Alimentação:** Frutos como figos, mangas e goiabas.
- **Defesa:** Voa à noite e se esconde na folhagem durante o dia.
- **Curiosidade:** Espalha sementes enquanto voa e ajuda a reflorestar.
- **Silhueta:** `src/app/art/silhueta-032.webp`

#### Nº 033 — Preá

*Galea spixii* · Incomum

- **Outros nomes:** preá-da-caatinga
- **Onde encontrar:** Caatinga e áreas abertas.
- **Habitat:** Caatinga, capoeiras e roçados.
- **Alimentação:** Capins, folhas e brotos.
- **Defesa:** Corre para moitas e tocas e vive em grupo.
- **Curiosidade:** É parente silvestre do porquinho-da-índia.
- **Silhueta:** `src/app/art/silhueta-033.webp`

#### Nº 034 — Raposa (cachorro-do-mato)

*Cerdocyon thous* · Incomum

- **Outros nomes:** raposa, cachorro-do-mato, graxaim
- **Onde encontrar:** Caatinga e bordas de mata, ao entardecer.
- **Habitat:** Caatinga, bordas de mata e áreas rurais.
- **Alimentação:** Come de tudo: frutos, insetos, pequenos animais e caranguejos.
- **Defesa:** Ativa à noite; foge e se esconde.
- **Curiosidade:** Tem orelhas curtas e arredondadas e uma cauda espessa, muitas vezes com a ponta preta.
- **Silhueta:** `src/app/art/silhueta-034.webp`

#### Nº 035 — Mocó

*Kerodon rupestris* · Raro

- **Onde encontrar:** Lajedos e serras da caatinga.
- **Habitat:** Lajedos e serras de pedra da caatinga.
- **Alimentação:** Folhas, cascas e brotos.
- **Defesa:** Se esconde em fendas; as patas têm almofadas que aderem à rocha.
- **Curiosidade:** Só existe na caatinga. Escala pedras e até árvores com facilidade.
- **Silhueta:** `src/app/art/silhueta-035.webp`

#### Nº 036 — Tatu-peba

*Euphractus sexcinctus* · Raro

- **Outros nomes:** peba, tatu
- **Onde encontrar:** Caatinga e tabuleiros.
- **Habitat:** Caatinga, cerrado e tabuleiros.
- **Alimentação:** Come de tudo: raízes, frutos, insetos e carcaças.
- **Defesa:** Carapaça de placas e escavação muito rápida.
- **Curiosidade:** Tem pelos claros saindo entre as placas da carapaça.
- **Silhueta:** `src/app/art/silhueta-036.webp`

#### Nº 037 — Tamanduá-mirim

*Tamandua tetradactyla* · Raro

- **Outros nomes:** tamanduá-de-colete, mambira
- **Onde encontrar:** Matas e caatinga; sobe em árvores.
- **Habitat:** Matas, caatinga e cerrado; sobe bem em árvores.
- **Alimentação:** Formigas e cupins capturados com a língua longa e pegajosa.
- **Defesa:** Fica de pé, abre os braços e ataca com garras fortes; também solta cheiro forte.
- **Curiosidade:** A ponta da cauda se enrola nos galhos. No dorso, a pelagem escura costuma formar um desenho de colete.
- **Silhueta:** `src/app/art/silhueta-037.webp`

#### Nº 038 — Boto-cinza

*Sotalia guianensis* · Raro

- **Outros nomes:** golfinho, boto
- **Onde encontrar:** Baías e estuários do litoral, como em Pipa (RN).
- **Habitat:** Baías, estuários e águas costeiras.
- **Alimentação:** Peixes, lulas e camarões.
- **Defesa:** Vive em grupo e nada rápido.
- **Curiosidade:** Ao subir para respirar, mostra uma pequena nadadeira triangular no meio do dorso.
- **Silhueta:** `src/app/art/silhueta-038.webp`

#### Nº 039 — Guariba-da-caatinga

*Alouatta ululata* · ⭐ Lendário

- **Outros nomes:** guariba, bugio
- **Onde encontrar:** Zoológico Sargento Prata (Fortaleza).
- **Habitat:** Matas secas e de transição no Maranhão, no Piauí e no Ceará.
- **Alimentação:** Folhas, frutos e flores.
- **Defesa:** Um ronco fortíssimo que avisa outros grupos para manter distância.
- **Curiosidade:** Em dezembro de 2025 nasceu em Fortaleza o primeiro filhote da espécie em cativeiro no mundo.
- **Onde registrar (lendária):** Zoológico Municipal Sargento Prata (Fortaleza, CE)
- **Silhueta:** `src/app/art/silhueta-039.webp`

#### Nº 040 — Macaco-prego-galego

*Sapajus flavius* · ⭐ Lendário

- **Onde encontrar:** Bica (João Pessoa).
- **Habitat:** Fragmentos de mata atlântica e mangues de Pernambuco à Paraíba, Rio Grande do Norte e Alagoas.
- **Alimentação:** Frutos, insetos, ovos e pequenos animais.
- **Defesa:** Grupos vigilantes e uso de pedras e galhos como ferramentas.
- **Curiosidade:** Tem pelagem amarelo-dourada e foi redescoberto pela ciência em 2006, depois de séculos sem registros.
- **Onde registrar (lendária):** Parque Zoobotânico Arruda Câmara (Bica) (João Pessoa, PB)
- **Silhueta:** `src/app/art/silhueta-040.webp`

#### Nº 041 — Onça-pintada

*Panthera onca* · ⭐ Lendário

- **Outros nomes:** onça, jaguar
- **Onde encontrar:** Zoológico Sargento Prata (Fortaleza).
- **Habitat:** Florestas, caatinga e cerrado bem preservados.
- **Alimentação:** Presas grandes, como catetos, capivaras e jacarés.
- **Defesa:** Mordida fortíssima e manchas que camuflam.
- **Curiosidade:** É o maior felino das Américas. As manchas em forma de roseta costumam ter pintas menores no centro.
- **Onde registrar (lendária):** Zoológico Municipal Sargento Prata (Fortaleza, CE)
- **Silhueta:** `src/app/art/silhueta-041.webp`

#### Nº 042 — Onça-parda

*Puma concolor* · ⭐ Lendário

- **Outros nomes:** suçuarana, puma
- **Onde encontrar:** Zoológico Sargento Prata (Fortaleza) e Bica (João Pessoa).
- **Habitat:** Caatinga, matas e serras.
- **Alimentação:** Veados, catetos e roedores.
- **Defesa:** Saltos longos e muita força; costuma evitar pessoas.
- **Curiosidade:** É um dos mamíferos com distribuição mais ampla nas Américas.
- **Onde registrar (lendária):** Zoológico Municipal Sargento Prata (Fortaleza, CE); Parque Zoobotânico Arruda Câmara (Bica) (João Pessoa, PB)
- **Silhueta:** `src/app/art/silhueta-042.webp`

#### Nº 043 — Anta

*Tapirus terrestris* · ⭐ Lendário

- **Onde encontrar:** Zoológico Sargento Prata (Fortaleza).
- **Habitat:** Florestas próximas a rios; no Nordeste, resta no Maranhão, no Piauí e na Bahia.
- **Alimentação:** Folhas, frutos e brotos.
- **Defesa:** Mergulha e foge pela água; tem pele grossa.
- **Curiosidade:** É o maior mamífero terrestre do Brasil e espalha muitas sementes: é chamada de jardineira da floresta.
- **Onde registrar (lendária):** Zoológico Municipal Sargento Prata (Fortaleza, CE)
- **Silhueta:** `src/app/art/silhueta-043.webp`

#### Nº 044 — Tamanduá-bandeira

*Myrmecophaga tridactyla* · ⭐ Lendário

- **Outros nomes:** tamanduá
- **Onde encontrar:** Zoológico Sargento Prata (Fortaleza).
- **Habitat:** Cerrados e campos do Piauí, do Maranhão e da Bahia.
- **Alimentação:** Formigas e cupins; a língua pode passar de meio metro.
- **Defesa:** Garras dianteiras enormes; fica de pé para se defender.
- **Curiosidade:** A cauda peluda cobre o corpo como um cobertor quando dorme.
- **Onde registrar (lendária):** Zoológico Municipal Sargento Prata (Fortaleza, CE)
- **Silhueta:** `src/app/art/silhueta-044.webp`

#### Nº 045 — Jaguatirica

*Leopardus pardalis* · ⭐ Lendário

- **Outros nomes:** gato-maracajá-açu
- **Onde encontrar:** Zoológico Sargento Prata (Fortaleza).
- **Habitat:** Matas e caatinga arborizada.
- **Alimentação:** Roedores, aves e répteis.
- **Defesa:** Camuflagem e hábitos noturnos.
- **Curiosidade:** É um felino de médio porte. Nas laterais do corpo, as manchas escuras se alongam e formam faixas.
- **Onde registrar (lendária):** Zoológico Municipal Sargento Prata (Fortaleza, CE)
- **Silhueta:** `src/app/art/silhueta-045.webp`

### Insetos (9)

#### Nº 046 — Abelha-africanizada

*Apis mellifera* · Comum

- **Outros nomes:** abelha, abelha-europeia
- **Onde encontrar:** Flores de jardins, praças e quintais.
- **Habitat:** Qualquer lugar com flores.
- **Alimentação:** Néctar e pólen.
- **Defesa:** Ferrão com veneno; defende a colmeia em grupo.
- **Curiosidade:** Resulta do cruzamento de abelhas europeias e africanas que se espalhou pelo Brasil a partir de 1956.
- **Segurança:** Não mexa em colmeias; pode haver ataque em grupo.
- **Silhueta:** `src/app/art/silhueta-046.webp`

#### Nº 047 — Mosquito-da-dengue

*Aedes aegypti* · Comum · Exótica

- **Outros nomes:** aedes, mosquito
- **Onde encontrar:** Dentro de casa e em quintais com água parada.
- **Habitat:** Casas e terrenos; as larvas crescem em água parada.
- **Alimentação:** Os machos tomam néctar; as fêmeas também picam para obter sangue para os ovos.
- **Defesa:** Voo silencioso; pica principalmente de dia.
- **Curiosidade:** Transmite dengue, zika e chikungunya. Eliminar água parada é a melhor proteção.
- **Silhueta:** `src/app/art/silhueta-047.webp`

#### Nº 048 — Joaninha

*Cycloneda sanguinea* · Comum

- **Onde encontrar:** Jardins e hortas.
- **Habitat:** Jardins, hortas e plantações.
- **Alimentação:** Pulgões e outros insetos pequenos.
- **Defesa:** Cores de alerta e um líquido amargo que solta pelas pernas.
- **Curiosidade:** É uma aliada da agricultura porque controla pragas sem veneno.
- **Silhueta:** `src/app/art/silhueta-048.webp`

#### Nº 049 — Libélula-andarilha

*Pantala flavescens* · Comum

- **Outros nomes:** libélula, lavadeira, lava-bunda
- **Onde encontrar:** Lagoas e áreas abertas.
- **Habitat:** Áreas abertas e lagoas.
- **Alimentação:** Mosquitos e outros insetos capturados em pleno voo.
- **Defesa:** Voo rápido e visão quase completa ao redor.
- **Curiosidade:** É um dos insetos que viajam mais longe: chega a atravessar oceanos.
- **Silhueta:** `src/app/art/silhueta-049.webp`

#### Nº 050 — Borboleta-do-maracujá

*Dione vanillae* · Comum

- **Sinônimos científicos:** *Agraulis vanillae*
- **Onde encontrar:** Jardins e cercas com maracujá.
- **Habitat:** Jardins, cercas e roças com maracujá.
- **Alimentação:** As lagartas comem folhas de maracujá; os adultos, néctar.
- **Defesa:** Acumula substâncias da planta que deixam um gosto ruim para predadores.
- **Curiosidade:** As asas são laranja por cima e têm manchas prateadas por baixo.
- **Silhueta:** `src/app/art/silhueta-050.webp`

#### Nº 051 — Saúva-limão

*Atta sexdens* · Incomum

- **Outros nomes:** saúva, formiga-cortadeira
- **Onde encontrar:** Trilhas de formigas carregando pedaços de folhas.
- **Habitat:** Solo de matas, roças e jardins.
- **Alimentação:** Um fungo que cultivam dentro do ninho usando folhas cortadas.
- **Defesa:** Soldados com mandíbulas grandes; cheiro de limão quando esmagada.
- **Curiosidade:** Não come as folhas: usa como adubo de uma "horta" de fungos.
- **Silhueta:** `src/app/art/silhueta-051.webp`

#### Nº 052 — Abelha-jandaíra

*Melipona subnitida* · Incomum

- **Outros nomes:** jandaíra
- **Onde encontrar:** Meliponários e caatinga.
- **Habitat:** Caatinga, em ocos de árvores.
- **Alimentação:** Néctar e pólen de plantas da caatinga.
- **Defesa:** Não tem ferrão; fecha a entrada da colmeia.
- **Curiosidade:** É uma abelha nativa do Nordeste; seu mel é muito valorizado e ela é criada em meliponários.
- **Silhueta:** `src/app/art/silhueta-052.webp`

#### Nº 053 — Borboleta-azul

*Morpho helenor* · Raro

- **Outros nomes:** morfo
- **Onde encontrar:** Matas úmidas e serras.
- **Habitat:** Matas úmidas e serras.
- **Alimentação:** Os adultos tomam o caldo de frutos fermentados.
- **Defesa:** O azul brilha e some no voo; por baixo, manchas que parecem olhos.
- **Curiosidade:** O azul não vem de pigmento, mas da estrutura das escamas, que refletem a luz.
- **Silhueta:** `src/app/art/silhueta-053.webp`

#### Nº 054 — Besouro-elefante

*Megasoma gyas* · Raro

- **Onde encontrar:** Caatinga, na estação chuvosa.
- **Habitat:** Caatinga, na estação chuvosa.
- **Alimentação:** Os adultos tomam seiva; as larvas comem madeira em decomposição.
- **Defesa:** Carapaça muito dura e chifres no macho.
- **Curiosidade:** É um dos maiores besouros do Brasil.
- **Silhueta:** `src/app/art/silhueta-054.webp`

### Répteis (9)

#### Nº 055 — Lagartixa-de-parede

*Hemidactylus mabouia* · Comum · Exótica

- **Outros nomes:** lagartixa, briba
- **Onde encontrar:** Paredes de casas à noite.
- **Habitat:** Paredes e forros de casas.
- **Alimentação:** Insetos atraídos pela luz.
- **Defesa:** Solta a cauda, que continua se mexendo para distrair o predador.
- **Curiosidade:** Veio da África. Os dedos têm lamelas que grudam até em vidro.
- **Silhueta:** `src/app/art/silhueta-055.webp`

#### Nº 056 — Calango

*Tropidurus hispidus* · Comum

- **Outros nomes:** lagartixa-preta
- **Onde encontrar:** Muros, pedras e calçadas ao sol.
- **Habitat:** Muros, pedras e calçadas ensolaradas.
- **Alimentação:** Insetos, aranhas e alguns frutos.
- **Defesa:** Corre e se esconde em frestas.
- **Curiosidade:** Os machos fazem "flexões" com o corpo para marcar território.
- **Silhueta:** `src/app/art/silhueta-056.webp`

#### Nº 057 — Teiú

*Salvator merianae* · Incomum

- **Outros nomes:** tejo, tejuaçu
- **Sinônimos científicos:** *Tupinambis merianae*
- **Onde encontrar:** Quintais com mato e caatinga.
- **Habitat:** Quintais com mato, matas e caatinga.
- **Alimentação:** Come de tudo: ovos, frutos, insetos e pequenos animais.
- **Defesa:** Golpes de cauda e mordida forte.
- **Curiosidade:** Na época da reprodução consegue aquecer o próprio corpo, algo raro entre os répteis.
- **Silhueta:** `src/app/art/silhueta-057.webp`

#### Nº 058 — Iguana

*Iguana iguana* · Incomum

- **Outros nomes:** camaleão
- **Onde encontrar:** Árvores perto de água e parques.
- **Habitat:** Árvores perto de rios, lagoas e parques.
- **Alimentação:** Folhas, flores e frutos.
- **Defesa:** Pula na água e usa a cauda como chicote.
- **Curiosidade:** Tem um "terceiro olho" no alto da cabeça que percebe luz e sombra.
- **Silhueta:** `src/app/art/silhueta-058.webp`

#### Nº 059 — Jabuti-piranga

*Chelonoidis carbonarius* · Incomum

- **Outros nomes:** jabuti
- **Sinônimos científicos:** *Geochelone carbonaria*
- **Onde encontrar:** Quintais e matas.
- **Habitat:** Matas e caatinga arbustiva.
- **Alimentação:** Frutos, folhas e flores.
- **Defesa:** Recolhe a cabeça e as patas para dentro do casco.
- **Curiosidade:** Tem escamas vermelhas nas patas e pode viver muitas décadas.
- **Segurança:** Não compre sem origem legal: o tráfico é comum.
- **Silhueta:** `src/app/art/silhueta-059.webp`

#### Nº 060 — Jiboia

*Boa constrictor* · Raro

- **Onde encontrar:** Matas e caatinga.
- **Habitat:** Matas e caatinga.
- **Alimentação:** Roedores, aves e lagartos.
- **Defesa:** Chiado alto e bote; não tem veneno.
- **Curiosidade:** Mata as presas por constrição, apertando com o corpo.
- **Segurança:** Não manuseie: a mordida é dolorosa.
- **Silhueta:** `src/app/art/silhueta-060.webp`

#### Nº 061 — Cascavel

*Crotalus durissus* · Raro

- **Onde encontrar:** Caatinga e áreas abertas.
- **Habitat:** Caatinga e áreas abertas e secas.
- **Alimentação:** Principalmente roedores.
- **Defesa:** Chocalho na cauda e veneno potente.
- **Curiosidade:** Ganha um gomo no chocalho a cada troca de pele, e não a cada ano.
- **Segurança:** Peçonhenta. Mantenha distância e procure atendimento se for picado.
- **Silhueta:** `src/app/art/silhueta-061.webp`

#### Nº 062 — Jacaré-de-papo-amarelo

*Caiman latirostris* · Raro

- **Outros nomes:** jacaré
- **Onde encontrar:** Rios e lagoas, como no São Francisco.
- **Habitat:** Rios, lagoas e mangues.
- **Alimentação:** Peixes, caramujos, crustáceos e aves.
- **Defesa:** Mordida forte e couro com placas.
- **Curiosidade:** A temperatura do ninho decide se os filhotes nascem machos ou fêmeas.
- **Silhueta:** `src/app/art/silhueta-062.webp`

#### Nº 063 — Tartaruga-verde

*Chelonia mydas* · Raro

- **Outros nomes:** aruanã, tartaruga
- **Onde encontrar:** Recifes e praias, ao subir para respirar.
- **Habitat:** Recifes e costões com algas.
- **Alimentação:** Adultas comem algas e plantas marinhas.
- **Defesa:** Casco resistente e nado ágil.
- **Curiosidade:** O nome vem da gordura esverdeada sob o casco, resultado da dieta de algas.
- **Silhueta:** `src/app/art/silhueta-063.webp`

### Anfíbios (6)

#### Nº 064 — Sapo-cururu

*Rhinella diptycha* · Comum

- **Outros nomes:** cururu, sapo
- **Sinônimos científicos:** *Rhinella jimi*, *Rhinella schneideri*
- **Onde encontrar:** Quintais à noite, perto de lâmpadas.
- **Habitat:** Quintais, campos e beiras de açudes.
- **Alimentação:** Insetos, especialmente besouros.
- **Defesa:** Glândulas atrás dos olhos com uma secreção tóxica.
- **Curiosidade:** Atrás dos olhos há duas glândulas salientes. Na pele do dorso, as saliências parecem verrugas.
- **Segurança:** Lave as mãos se tocar e não deixe cães morderem.
- **Silhueta:** `src/app/art/silhueta-064.webp`

#### Nº 065 — Perereca-de-banheiro

*Scinax x-signatus* · Comum

- **Outros nomes:** perereca
- **Onde encontrar:** Banheiros e paredes úmidas.
- **Habitat:** Casas, banheiros e paredes úmidas.
- **Alimentação:** Insetos pequenos.
- **Defesa:** Pula longe e gruda em superfícies lisas.
- **Curiosidade:** Tem um desenho em forma de X nas costas, que dá nome à espécie.
- **Silhueta:** `src/app/art/silhueta-065.webp`

#### Nº 066 — Rã-pimenta

*Leptodactylus vastus* · Incomum

- **Onde encontrar:** Açudes e áreas alagadas na chuva.
- **Habitat:** Açudes e áreas alagadas.
- **Alimentação:** Insetos, outros sapos e até pequenos roedores.
- **Defesa:** Secreção na pele que arde nos olhos e na boca.
- **Curiosidade:** Os girinos ficam em um ninho de espuma junto à poça até a água alcançá-los.
- **Silhueta:** `src/app/art/silhueta-066.webp`

#### Nº 067 — Rã-touro

*Aquarana catesbeiana* · Incomum · Exótica

- **Sinônimos científicos:** *Lithobates catesbeianus*, *Rana catesbeiana*
- **Onde encontrar:** Ranários e açudes.
- **Habitat:** Açudes e ranários.
- **Alimentação:** Quase tudo que cabe na boca: insetos, peixes e outros sapos.
- **Defesa:** Tamanho grande e saltos fortes.
- **Curiosidade:** Veio da América do Norte e é invasora: compete com rãs nativas e as devora.
- **Silhueta:** `src/app/art/silhueta-067.webp`

#### Nº 068 — Perereca-macaco

*Pithecopus nordestinus* · Raro

- **Sinônimos científicos:** *Phyllomedusa nordestina*
- **Onde encontrar:** Caatinga e matas, na estação chuvosa.
- **Habitat:** Caatinga e matas, perto de poças temporárias.
- **Alimentação:** Insetos.
- **Defesa:** Secreção na pele e cores escondidas nas patas.
- **Curiosidade:** Em vez de pular, anda devagar pelos galhos; põe os ovos em folhas sobre a água.
- **Silhueta:** `src/app/art/silhueta-068.webp`

#### Nº 069 — Cobra-cega

*Siphonops annulatus* · Raro

- **Outros nomes:** cecília, minhocão
- **Onde encontrar:** Solo úmido, sob troncos e pedras.
- **Habitat:** Solo úmido e fofo.
- **Alimentação:** Minhocas e larvas.
- **Defesa:** Secreção pegajosa e vida debaixo da terra.
- **Curiosidade:** Não é cobra, é anfíbio. Os filhotes se alimentam de uma camada da pele da mãe.
- **Silhueta:** `src/app/art/silhueta-069.webp`

## Plantas

### Briófitas (5)

#### Nº 070 — Hepática-comum

*Marchantia polymorpha* · Comum

- **Outros nomes:** hepática
- **Onde encontrar:** Muros úmidos, vasos e calçadas.
- **Habitat:** Muros úmidos, vasos e calçadas sombreadas.
- **Alimentação:** Faz fotossíntese e absorve água por todo o corpo achatado, sem raízes verdadeiras.
- **Defesa:** Produz substâncias de cheiro e gosto que afastam pequenos animais.
- **Curiosidade:** Tem pequenas taças cheias de "sementinhas" de clone, espalhadas pelas gotas de chuva.
- **Silhueta:** `src/app/art/silhueta-070.webp`

#### Nº 071 — Musgo-prateado

*Bryum argenteum* · Comum

- **Onde encontrar:** Frestas de calçadas e telhados.
- **Habitat:** Frestas de calçadas, muros e telhados.
- **Alimentação:** Faz fotossíntese e absorve a água da chuva e do orvalho direto pelas folhinhas.
- **Defesa:** Seca por completo e volta a viver quando molha.
- **Curiosidade:** Tem um brilho prateado e é um dos musgos mais espalhados do mundo.
- **Silhueta:** `src/app/art/silhueta-071.webp`

#### Nº 072 — Musgo-fissidente

*Fissidens* (gênero) · Incomum

- **Onde encontrar:** Barrancos úmidos e troncos.
- **Habitat:** Barrancos úmidos, pedras e troncos.
- **Alimentação:** Faz fotossíntese e retém água entre as folhinhas.
- **Defesa:** Cresce em tufos densos que guardam umidade.
- **Curiosidade:** As folhas ficam em duas fileiras, como uma pena.
- **Silhueta:** `src/app/art/silhueta-072.webp`

#### Nº 073 — Antócero

*Anthoceros* (gênero) · Raro

- **Onde encontrar:** Solo úmido e barrancos.
- **Habitat:** Solo úmido e barrancos sombreados.
- **Alimentação:** Faz fotossíntese e abriga microrganismos que capturam nitrogênio do ar.
- **Defesa:** Vive rente ao solo úmido.
- **Curiosidade:** Produz pequenas hastes em forma de chifre que liberam os esporos.
- **Silhueta:** `src/app/art/silhueta-073.webp`

#### Nº 074 — Esfagno

*Sphagnum* (gênero) · Raro

- **Onde encontrar:** Brejos de serra, como na Ibiapaba e em Baturité.
- **Habitat:** Brejos de serras úmidas.
- **Alimentação:** Faz fotossíntese e deixa a água ao redor ácida.
- **Defesa:** A água ácida dificulta fungos e bactérias.
- **Curiosidade:** Absorve muitas vezes o próprio peso em água e forma turfeiras.
- **Silhueta:** `src/app/art/silhueta-074.webp`

### Pteridófitas (5)

#### Nº 075 — Samambaia-americana

*Nephrolepis exaltata* · Comum

- **Outros nomes:** samambaia
- **Onde encontrar:** Vasos, varandas e muros.
- **Habitat:** Vasos, muros e matas úmidas.
- **Alimentação:** Faz fotossíntese; as raízes absorvem água e sais minerais.
- **Defesa:** Espalha-se por caules rasteiros que formam novas plantas.
- **Curiosidade:** Não tem flores nem sementes: se reproduz por esporos guardados em pontinhos marrons sob as folhas.
- **Silhueta:** `src/app/art/silhueta-075.webp`

#### Nº 076 — Avenca

*Adiantum raddianum* · Comum

- **Onde encontrar:** Vasos e paredes úmidas na sombra.
- **Habitat:** Lugares úmidos e sombreados, como vasos e paredes.
- **Alimentação:** Faz fotossíntese; precisa de umidade constante.
- **Defesa:** As folhinhas repelem água e não ficam encharcadas.
- **Curiosidade:** Tem hastes pretas, finas e brilhantes.
- **Silhueta:** `src/app/art/silhueta-076.webp`

#### Nº 077 — Salvínia

*Salvinia auriculata* · Incomum

- **Onde encontrar:** Lagoas e açudes; flutuante.
- **Habitat:** Lagoas e açudes de água parada.
- **Alimentação:** Faz fotossíntese; uma folha submersa, que parece raiz, absorve nutrientes da água.
- **Defesa:** Pelos em forma de batedor de ovos prendem ar e repelem a água.
- **Curiosidade:** As folhas flutuantes têm pelos que prendem uma camada de ar quando a água as cobre.
- **Silhueta:** `src/app/art/silhueta-077.webp`

#### Nº 078 — Cavalinha

*Equisetum giganteum* · Incomum

- **Onde encontrar:** Margens de rios e jardins.
- **Habitat:** Margens de rios e lugares encharcados.
- **Alimentação:** Faz fotossíntese pelos caules verdes.
- **Defesa:** Caules ricos em sílica, ásperos ao toque.
- **Curiosidade:** Seu grupo existe desde antes dos dinossauros; os caules são ocos e divididos em nós.
- **Silhueta:** `src/app/art/silhueta-078.webp`

#### Nº 079 — Jericó

*Selaginella convoluta* · Raro

- **Outros nomes:** mão-fechada, planta-da-ressurreição
- **Onde encontrar:** Lajedos da caatinga.
- **Habitat:** Lajedos e solos rasos da caatinga.
- **Alimentação:** Faz fotossíntese quando há água.
- **Defesa:** Na seca se enrola e parece morta.
- **Curiosidade:** Parece ressuscitar: abre e fica verde de novo com a chuva.
- **Silhueta:** `src/app/art/silhueta-079.webp`

### Angiospermas (25)

#### Nº 080 — Cajueiro

*Anacardium occidentale* · Comum

- **Outros nomes:** caju
- **Onde encontrar:** Litoral, quintais e cultivos.
- **Habitat:** Vegetação costeira e outros ambientes; também amplamente cultivado.
- **Alimentação:** Faz fotossíntese; as flores alimentam abelhas e o pseudofruto alimenta aves, morcegos e pessoas.
- **Defesa:** A casca da castanha tem um óleo cáustico que queima a pele.
- **Curiosidade:** A parte carnosa e colorida não é o fruto verdadeiro: o fruto é a castanha presa embaixo.
- **Referências:** [Embrapa — contexto e história do agroecossistema do caju](https://apct.sede.embrapa.br/cct/pt_BR/article/download/26382/14243/125762); [Embrapa — publicação sobre o cajueiro](https://www.infoteca.cnptia.embrapa.br/bitstream/doc/384261/1/fd520001.pdf)
- **Silhueta:** `src/app/art/silhueta-080.webp`

#### Nº 081 — Pitangueira

*Eugenia uniflora* · Comum

- **Outros nomes:** pitanga
- **Onde encontrar:** Quintais e praças.
- **Habitat:** Mata Atlântica e outras formações, incluindo restingas.
- **Alimentação:** Faz fotossíntese; os frutos alimentam aves e saguis.
- **Defesa:** As folhas têm óleos de cheiro forte.
- **Curiosidade:** Os frutos têm sulcos como gomos e mudam de verde para laranja e vermelho ao amadurecer.
- **Referências:** [JBRJ — Eugenia uniflora, Lista da Flora do Brasil](https://floradobrasil2015.jbrj.gov.br/FB10560); [Fundação Zoobotânica do RS — ficha botânica da pitangueira](https://saude.rs.gov.br/upload/arquivos/carga20190154/17115411-e-book-plantas-medicinais.pdf)
- **Silhueta:** `src/app/art/silhueta-081.webp`

#### Nº 082 — Mangueira

*Mangifera indica* · Comum · Exótica

- **Outros nomes:** manga
- **Onde encontrar:** Ruas e quintais.
- **Habitat:** Ruas, praças e quintais.
- **Alimentação:** Faz fotossíntese; os frutos alimentam morcegos, aves e saguis.
- **Defesa:** A seiva da casca do fruto pode irritar a pele.
- **Curiosidade:** Veio da Ásia e foi trazida pelos portugueses; hoje sombreia muitas ruas do Nordeste.
- **Silhueta:** `src/app/art/silhueta-082.webp`

#### Nº 083 — Coqueiro

*Cocos nucifera* · Comum · Exótica

- **Outros nomes:** coco, coqueiro-da-bahia
- **Onde encontrar:** Litoral e quintais.
- **Habitat:** Praias e quintais do litoral.
- **Alimentação:** Faz fotossíntese; tolera solo arenoso e salgado.
- **Defesa:** A casca grossa e fibrosa protege a semente.
- **Curiosidade:** O fruto flutua no mar e pode germinar em praias distantes.
- **Silhueta:** `src/app/art/silhueta-083.webp`

#### Nº 084 — Bananeira

*Musa × paradisiaca* · Comum · Exótica

- **Outros nomes:** banana
- **Sinônimos científicos:** *Musa paradisiaca*
- **Onde encontrar:** Quintais e cultivos.
- **Habitat:** Quintais, sítios e cultivos.
- **Alimentação:** Faz fotossíntese; as flores produzem néctar para morcegos, abelhas e beija-flores.
- **Defesa:** Rebrota da base depois de cortada.
- **Curiosidade:** Não é árvore: o "tronco" é formado pelas bainhas das folhas enroladas.
- **Silhueta:** `src/app/art/silhueta-084.webp`

#### Nº 085 — Goiabeira

*Psidium guajava* · Comum

- **Outros nomes:** goiaba
- **Onde encontrar:** Quintais e terrenos.
- **Habitat:** Quintais, terrenos e beiras de mata.
- **Alimentação:** Faz fotossíntese; os frutos alimentam aves, morcegos e saguis.
- **Defesa:** A casca do tronco descasca em placas lisas.
- **Curiosidade:** O fruto é rico em vitamina C e tem polpa branca ou vermelha.
- **Silhueta:** `src/app/art/silhueta-085.webp`

#### Nº 086 — Aceroleira

*Malpighia emarginata* · Comum · Exótica

- **Outros nomes:** acerola
- **Onde encontrar:** Quintais e cultivos.
- **Habitat:** Quintais e cultivos.
- **Alimentação:** Faz fotossíntese; os frutos vermelhos alimentam aves.
- **Defesa:** Arbusto denso de galhos finos.
- **Curiosidade:** O fruto tem muito mais vitamina C que a laranja; o Nordeste é grande produtor.
- **Silhueta:** `src/app/art/silhueta-086.webp`

#### Nº 087 — Maracujazeiro

*Passiflora edulis* · Comum

- **Outros nomes:** maracujá
- **Onde encontrar:** Cercas e quintais.
- **Habitat:** Cercas, latadas e quintais.
- **Alimentação:** Faz fotossíntese; as flores grandes são polinizadas por mamangavas.
- **Defesa:** Gavinhas que se enrolam para subir; folhas com substâncias amargas.
- **Curiosidade:** Também é chamado de flor-da-paixão por causa do formato da flor.
- **Silhueta:** `src/app/art/silhueta-087.webp`

#### Nº 088 — Juazeiro

*Sarcomphalus joazeiro* · Comum

- **Outros nomes:** juá, joazeiro
- **Sinônimos científicos:** *Ziziphus joazeiro*
- **Onde encontrar:** Caatinga e praças do sertão.
- **Habitat:** Caatinga e praças das cidades do sertão.
- **Alimentação:** Faz fotossíntese mesmo na seca; os frutos alimentam animais silvestres e o gado.
- **Defesa:** Ramos com espinhos.
- **Curiosidade:** Fica verde durante a seca toda. A raspa da casca já foi usada como "sabão" para os dentes.
- **Silhueta:** `src/app/art/silhueta-088.webp`

#### Nº 089 — Carnaúba

*Copernicia prunifera* · Incomum

- **Outros nomes:** carnaubeira, carnaíba
- **Onde encontrar:** Várzeas do Nordeste; árvore-símbolo do Ceará.
- **Habitat:** Palmeirais, incluindo baixadas e várzeas do Nordeste.
- **Alimentação:** Faz fotossíntese; os frutos alimentam aves e morcegos.
- **Defesa:** Uma camada de cera nas folhas reduz a perda de água.
- **Curiosidade:** O pó que cobre as folhas vira uma cera usada em polidores, cosméticos e até em chocolates.
- **Referências:** [UFERSA — estudo em população natural de carnaúba no Piauí](https://periodicos.ufersa.edu.br/index.php/caatinga/article/view/2839); [Fitotério da USP — plantas notáveis, ficha carnaúba](https://biologiavegetal.com.br/wp-content/uploads/2020/07/00070_plantas_notaveis_no_fitoterio_do_departamento_de_botanica_da_universidade_de_sao_paulo_intistuto_de_biociencias_usp.pdf)
- **Silhueta:** `src/app/art/silhueta-089.webp`

#### Nº 090 — Mandacaru

*Cereus jamacaru* · Incomum

- **Outros nomes:** jamacaru
- **Onde encontrar:** Caatinga.
- **Habitat:** Caatinga.
- **Alimentação:** Faz fotossíntese pelo caule; as flores noturnas atraem morcegos e mariposas, e os frutos alimentam aves.
- **Defesa:** Espinhos e caule que guarda água.
- **Curiosidade:** Na crença popular, quando floresce na seca é sinal de que a chuva vai chegar.
- **Referências:** [Flora do Pico do Jabre, Paraíba: Cactaceae — levantamento botânico](https://www.scielo.br/j/abb/a/5qXjnDmMFsYtmKDGVw4h9Sq/?lang=pt)
- **Silhueta:** `src/app/art/silhueta-090.webp`

#### Nº 091 — Jurema-preta

*Mimosa tenuiflora* · Incomum

- **Outros nomes:** jurema preta, Mimosa hostilis
- **Onde encontrar:** Caatinga.
- **Habitat:** Caatinga e Cerrado.
- **Alimentação:** Faz fotossíntese e, com bactérias nas raízes, captura nitrogênio do ar.
- **Defesa:** Espinhos nos ramos.
- **Curiosidade:** É uma das primeiras plantas a ocupar áreas degradadas da caatinga.
- **Referências:** [JBRJ — Catálogo de plantas e fungos do Brasil, volume 2, p. 1070](https://www.gov.br/jbrj/pt-br/centrais-de-conteudo/publicacoes/plantas_fungos_vol2.pdf); [Estudo original sobre crescimento de Mimosa tenuiflora](https://www.scielo.br/j/cerne/a/k3bt4bX3ybRngRfvxMHjrGG/abstract/?goto=previous&lang=pt)
- **Silhueta:** `src/app/art/silhueta-091.webp`

#### Nº 092 — Catingueira

*Cenostigma pyramidale* · Incomum

- **Outros nomes:** catingueira-verdadeira, Poincianella pyramidalis, Caesalpinia pyramidalis
- **Onde encontrar:** Caatinga.
- **Habitat:** Caatinga.
- **Alimentação:** Faz fotossíntese; as flores amarelas alimentam abelhas.
- **Defesa:** Perde as folhas na seca para economizar água.
- **Curiosidade:** Brota logo com as primeiras chuvas, colorindo a caatinga de verde.
- **Referências:** [Embrapa Semiárido — Catingueira-verdadeira, 2023](https://www.infoteca.cnptia.embrapa.br/handle/doc/1154218?locale=pt_BR); [JBRJ — monografia de Cenostigma](https://monografiasfloradobrasil.jbrj.gov.br/cenostigma.pdf)
- **Silhueta:** `src/app/art/silhueta-092.webp`

#### Nº 093 — Macambira

*Bromelia laciniosa* · Incomum

- **Outros nomes:** macambira-de-folha
- **Onde encontrar:** Caatinga.
- **Habitat:** Caatinga.
- **Alimentação:** Faz fotossíntese de forma econômica, abrindo os poros à noite.
- **Defesa:** Folhas com espinhos curvos nas bordas.
- **Curiosidade:** Na seca extrema, a base das folhas já foi usada como alimento por sertanejos e pelo gado.
- **Referências:** [CPRH de Pernambuco — levantamento com origem das espécies](https://www2.cprh.pe.gov.br/wp-content/uploads/2022/09/RAS-CTR-Itaparica.pdf); [Revista Macambira — estudo taxonômico, 2021](https://revista.lapprudes.net/RM/article/download/563/446/2021)
- **Silhueta:** `src/app/art/silhueta-093.webp`

#### Nº 094 — Cajazeira

*Spondias mombin* · Incomum

- **Outros nomes:** cajá, taperebá
- **Onde encontrar:** Quintais e matas úmidas.
- **Habitat:** Quintais, sítios e matas úmidas.
- **Alimentação:** Faz fotossíntese; os frutos alimentam aves, morcegos e mamíferos.
- **Defesa:** Perde as folhas na estação seca.
- **Curiosidade:** O fruto amarelo e azedinho vira suco e sorvete; é parente do umbu.
- **Silhueta:** `src/app/art/silhueta-094.webp`

#### Nº 095 — Ipê-amarelo

*Handroanthus serratifolius* · Incomum

- **Outros nomes:** ipê, pau-d'arco
- **Sinônimos científicos:** *Tabebuia serratifolia*
- **Onde encontrar:** Praças e matas; floresce na seca.
- **Habitat:** Praças, ruas e matas.
- **Alimentação:** Faz fotossíntese; as flores alimentam abelhas grandes e beija-flores.
- **Defesa:** Madeira muito dura e resistente a cupins.
- **Curiosidade:** Floresce sem folhas no auge da seca; as sementes têm asas e voam com o vento.
- **Silhueta:** `src/app/art/silhueta-095.webp`

#### Nº 096 — Xique-xique

*Xiquexique gounellei* · Incomum

- **Sinônimos científicos:** *Pilosocereus gounellei*
- **Onde encontrar:** Caatinga.
- **Habitat:** Caatinga, em solos pedregosos.
- **Alimentação:** Faz fotossíntese pelo caule; as flores abrem à noite e os frutos alimentam aves.
- **Defesa:** Espinhos longos e caule que guarda água.
- **Curiosidade:** Os ramos crescem para os lados e depois sobem, como um candelabro baixo.
- **Silhueta:** `src/app/art/silhueta-096.webp`

#### Nº 097 — Umbuzeiro

*Spondias tuberosa* · Raro

- **Outros nomes:** umbu, imbu, imbuzeiro
- **Onde encontrar:** Semiárido.
- **Habitat:** Caatinga e ambientes do semiárido.
- **Alimentação:** Faz fotossíntese; os frutos alimentam animais e pessoas na seca.
- **Defesa:** Guarda água em estruturas nas raízes.
- **Curiosidade:** Euclides da Cunha a chamou de árvore sagrada do sertão, pela sombra e pelos frutos na seca.
- **Referências:** [Revisão taxonômica de Spondias — estudo original](https://pmc.ncbi.nlm.nih.gov/articles/PMC4547026/)
- **Silhueta:** `src/app/art/silhueta-097.webp`

#### Nº 098 — Licuri

*Syagrus coronata* · Raro

- **Outros nomes:** ouricuri, licurizeiro
- **Onde encontrar:** Semiárido baiano.
- **Habitat:** Semiárido, com destaque para a Caatinga.
- **Alimentação:** Faz fotossíntese; os cocos alimentam aves, como araras, e pessoas.
- **Defesa:** Tolera longas secas.
- **Curiosidade:** Os cocos são o principal alimento de uma arara-azul ameaçada que vive no raso da Catarina, na Bahia.
- **Referências:** [UFPR — estudo sobre Syagrus coronata e seus frutos](https://revistas.ufpr.br/made/article/view/68852); [Governo da Bahia — licuri nativo da Caatinga](https://www.ba.gov.br/sdr/noticias/2022-08-17/licuri-da-agricultura-familiar-da-bahia-e-exportado-para-china)
- **Silhueta:** `src/app/art/silhueta-098.webp`

#### Nº 099 — Mangabeira

*Hancornia speciosa* · Raro

- **Outros nomes:** mangaba
- **Onde encontrar:** Tabuleiros costeiros e restingas.
- **Habitat:** Restingas, tabuleiros e áreas de Cerrado e transição.
- **Alimentação:** Faz fotossíntese; os frutos alimentam animais e pessoas.
- **Defesa:** Solta um látex branco quando ferida.
- **Curiosidade:** O fruto só fica bom para comer depois de cair e amolecer; o látex já foi usado para fazer borracha.
- **Referências:** [Embrapa — estudo com procedências nativas de mangabeiras](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/995941/1/CPAFAP2014BPD84Mangabeira1105.pdf)
- **Silhueta:** `src/app/art/silhueta-099.webp`

#### Nº 100 — Umburana-de-cambão

*Commiphora leptophloeos* · Raro

- **Outros nomes:** imburana-de-cambão, umburana de cambão, imburana de cambão, umburana-de-espinho
- **Sinônimos científicos:** *Bursera leptophloeos*
- **Onde encontrar:** Caatinga.
- **Habitat:** Caatinga e outras formações secas.
- **Alimentação:** Faz fotossíntese; as folhas aparecem só na estação chuvosa.
- **Defesa:** Ramos com espinhos e casca que se solta em lâminas.
- **Curiosidade:** A casca fina se solta em lâminas e deixa à mostra partes esverdeadas do tronco.
- **Referências:** [MMA / Embrapa — Umburana-de-cambão, Plantas para o futuro: Nordeste](https://www.infoteca.cnptia.embrapa.br/handle/doc/1103454)
- **Silhueta:** `src/app/art/silhueta-100.webp`

#### Nº 101 — Aroeira-do-sertão

*Myracrodruon urundeuva* · Raro

- **Outros nomes:** aroeira, urundeúva
- **Sinônimos científicos:** *Astronium urundeuva*
- **Onde encontrar:** Caatinga.
- **Habitat:** Caatinga e matas secas.
- **Alimentação:** Faz fotossíntese; perde as folhas na seca.
- **Defesa:** Madeira duríssima que quase não apodrece.
- **Curiosidade:** Foi tão explorada pela madeira que chegou a entrar em listas de espécies ameaçadas.
- **Silhueta:** `src/app/art/silhueta-101.webp`

#### Nº 102 — Coroa-de-frade

*Melocactus zehntneri* · Raro

- **Onde encontrar:** Lajedos da caatinga.
- **Habitat:** Lajedos e solos pedregosos da caatinga.
- **Alimentação:** Faz fotossíntese pelo caule; os frutos rosados são comidos por lagartos, que espalham as sementes.
- **Defesa:** Espinhos fortes e curvos.
- **Curiosidade:** No topo cresce uma "coroa" avermelhada, de onde saem as flores e os frutos.
- **Silhueta:** `src/app/art/silhueta-102.webp`

#### Nº 103 — Pau-brasil

*Paubrasilia echinata* · Raro

- **Outros nomes:** pau brasil, ibirapitanga, Caesalpinia echinata
- **Onde encontrar:** Mata atlântica nordestina; plantado em praças e campi.
- **Habitat:** Mata Atlântica, incluindo formações costeiras.
- **Alimentação:** Faz fotossíntese; as flores amarelas atraem abelhas.
- **Defesa:** Ramos e tronco com espinhos.
- **Curiosidade:** Deu nome ao país; sua madeira é usada até hoje em arcos de violino.
- **Referências:** [JBRJ — Paubrasilia echinata, Flora do Brasil](https://floradobrasil2020.jbrj.gov.br/FB602728); [CNCFlora — ficha de Paubrasilia echinata](https://cncflora.jbrj.gov.br/taxon/602728)
- **Silhueta:** `src/app/art/silhueta-103.webp`

#### Nº 104 — Orquídea-rainha-do-nordeste

*Cattleya labiata* · ⭐ Lendário

- **Outros nomes:** cattleya
- **Onde encontrar:** Jardim Botânico do Recife.
- **Habitat:** Sobre árvores e rochas de serras úmidas do Nordeste.
- **Alimentação:** Faz fotossíntese; as raízes captam água e nutrientes da chuva e do ar, sem parasitar a árvore.
- **Defesa:** Caules engrossados guardam água para a seca.
- **Curiosidade:** Tem flores grandes, lilases e perfumadas; é ameaçada pela coleta ilegal.
- **Onde registrar (lendária):** Jardim Botânico do Recife (Recife, PE)
- **Silhueta:** `src/app/art/silhueta-104.webp`

## Resumo por grupo

| Grupo | Comum | Incomum | Raro | Lendário | Total |
|---|---|---|---|---|---|
| Vida aquática | 7 | 1 | 5 | 1 | 14 |
| Aves | 6 | 6 | 1 | 2 | 15 |
| Mamíferos | 2 | 3 | 4 | 7 | 16 |
| Insetos | 5 | 2 | 2 | 0 | 9 |
| Répteis | 2 | 3 | 4 | 0 | 9 |
| Anfíbios | 2 | 2 | 2 | 0 | 6 |
| Briófitas | 2 | 1 | 2 | 0 | 5 |
| Pteridófitas | 2 | 2 | 1 | 0 | 5 |
| Angiospermas | 9 | 8 | 7 | 1 | 25 |
| **Total** | **37** | **28** | **28** | **11** | **104** |

## Pendências

- Revisão humana de todas as fichas, com fonte, licença e revisor (regra de `content/`).
- Confirmar com cada instituição se a lendária ainda está em exposição antes de publicar (ver v2).
- Definir a referência taxonômica do jogo para a umburana-de-cambão (*Commiphora* × *Bursera*), como registrado na v2.
