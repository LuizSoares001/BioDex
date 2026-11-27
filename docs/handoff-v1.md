# BioDex — passagem de contexto v1

> 27/11/2026, 20h30 (Fortaleza). Escrito por Claude a pedido do Caio, para o Fernando (Luiz) continuar os próximos ajustes a partir desta branch. Resume o que foi discutido e configurado nas conversas do Caio com o Claude em 27/11.

## 1. Onde está a versão principal

- **Branch principal deste trabalho:** `claude/prototipo-biodex` no fork `Caionbr/BioDex`, criada a partir de `codex/estrutura-inicial`.
- O Caio decidiu que **esta versão, feita no PC dele e ligada ao iNaturalist, é a base** para as próximas mudanças.
- Existe uma segunda versão, feita em paralelo na nuvem, na branch `claude/biodex-nordeste-prototipo`. Ela **não é a principal**. Ficou como referência de ideias (ver seção 7). Não fazer merge das duas: as duas mexem em `src/server/static.mjs` e o app ficaria com duas BioDex.

## 2. O que o app faz hoje

Servidor Node puro, sem dependências (`src/server/server.mjs`, porta 3001). A tela em `/` tem três abas:

1. **BioDex (página principal).** Lista Nº 001–104 à direita e um visor grande à esquerda, no estilo das enciclopédias de jogos de monstros, com visual original. Não usar nomes, logos, arte, sons nem o visual exato de Pokémon, e nunca escrever "Pokémon" na interface.
   - **Espécie registrada:** mostra a foto da própria pessoa, o nome e a ficha: grupo, raridade, habitat, o que come, como se defende, curiosidade, onde encontrar e alertas de segurança.
   - **Espécie não descoberta:** mostra a silhueta escura e "?????", sem o nome.
   - **Espécie acertada no quiz:** mostra a silhueta com o nome e a dica de onde encontrar. Para registrar de vez, ainda precisa da foto.
2. **Registrar.** A pessoa manda uma foto. O iNaturalist sugere até 5 espécies, e cada sugestão vem marcada como "Na BioDex · Nº", "Já registrada" ou "Fora da BioDex". A pessoa compara e escolhe.
   - Espécie do catálogo: é revelada com a foto, e a pessoa ganha XP pela raridade.
   - Espécie fora do catálogo: rende +5 XP só na primeira vez de cada táxon e fica em "Outras descobertas". **Ideia para versões futuras:** espécies registradas por muita gente numa região entram na BioDex daquela região.
   - A localização (EXIF) é removida da foto antes do envio.
3. **Quiz.** Sorteia só espécies ainda não descobertas, como forma de ajudar a pessoa a descobri-las. Mostra silhueta, grupo e raridade, com pistas uma a uma (onde vive, o que come, como se defende, curiosidade) e 4 opções de nome. Até +10 XP por acerto: menos pistas e menos erros valem mais.

Nível: a cada 100 XP (`LEVEL_XP` em `src/modules/collection/biodex.mjs`).

## 3. Mapa do código desta branch

| Caminho | O que é | Frente (AGENTS.md) |
|---|---|---|
| `content/biodex-species.mjs` | Catálogo de 104 espécies, com fichas, sinônimos, instituições e referências | Caio + Claude |
| `src/modules/collection/biodex.mjs` | Coleção, correspondência sugestão → catálogo, XP, quiz | Caio + Claude |
| `src/modules/collection/photo-store.mjs` | Fotos salvas em `database/local/photos` | Caio + Claude |
| `src/server/routes/biodex.mjs` | Rotas `/api/biodex/*` | **Luiz + Codex (revisar)** |
| `src/server/server.mjs`, `src/server/static.mjs` | Ligação das rotas novas e dos arquivos estáticos | **Luiz + Codex (revisar)** |
| `src/app/index.html`, `app.js`, `style.css`, `silhouettes.js` | Telas novas, com 74 silhuetas por forma de corpo | Caio + Claude |
| `tests/biodex.test.mjs` | 4 testes novos | — |
| `docs/species-scope-v1.md`, `docs/species-scope-v2.md` | Escopo de espécies (v2 vale; v1 é histórico) | Caio + Claude |

A interface antiga (`src/app/art.js` e `photo.js`) foi removida nesta branch. As rotas antigas `/api/game/*` e o catálogo `content/plants-northeast.mjs` continuam funcionando.

### Rotas da BioDex

Todas, exceto `sessions` e `photos`, exigem o cabeçalho `X-BioDex-Session`.

| Método e rota | Uso |
|---|---|
| `POST /api/biodex/sessions` | Cria uma sessão e devolve `{ sessionId }` |
| `GET /api/biodex` | Estado da BioDex da sessão (entradas, XP, nível) |
| `POST /api/biodex/captures` | Corpo = bytes da imagem (`image/jpeg`, `png` ou `webp`, até 10 MiB). Devolve `captureId`, `photoUrl` e `candidates[]` com `inBiodex`, `dexNumber` e `alreadyRegistered` |
| `POST /api/biodex/captures/:id/confirm` | `{ "index": n }` escolhe a sugestão e devolve `result` (`registered`, repetida ou fora), `earnedXp` e `entry` |
| `GET /api/biodex/photos/:id` | Foto salva (id longo e aleatório) |
| `POST /api/biodex/quiz`, `/quiz/:id/clue`, `/quiz/:id/answer` | Quiz |

## 4. Como rodar

Requisito: Node 20 ou mais novo, sem `npm install`.

```bash
node --test tests/*.test.mjs   # 17 testes; use o glob (node --test tests/ falha)
node src/server/server.mjs     # http://127.0.0.1:3001
node scripts/demo-server.mjs   # demonstração sem token: http://127.0.0.1:3002
```

- **Demonstração sem iNaturalist:** `scripts/demo-server.mjs` sobe o mesmo app com um identificador simulado e os dados só em memória. Cada foto enviada vira a próxima espécie de uma fila fixa. Serve para mexer nas telas sem gastar a API e sem token.
- **Quando uma espécie do catálogo não é reconhecida:** a correspondência (`createMatcher` em `src/modules/collection/biodex.mjs`) compara o binômio da sugestão do iNaturalist e o nome aceito pelo GBIF com `scientificName` e `synonyms`. Se não achar, compara o gênero, mas nunca família ou nível acima. Se o iNaturalist usar outro nome para uma espécie da lista, basta acrescentar esse nome em `synonyms` na espécie em `content/biodex-species.mjs`.

- **Token do iNaturalist:** crie `.env.local` na raiz com `INATURALIST_USER_JWT=<token>`. Veja `.env.example`.
  - O JWT vale cerca de 24 h e vem do fluxo autorizado do iNaturalist (conta logada, `https://www.inaturalist.org/users/api_token`).
  - `.env.*` está no `.gitignore`. **Nunca** commitar o token.
  - Sem token, `/api/health` responde `identification: "not_configured"` e o Registrar fica bloqueado.
- **Dados locais:** progresso e fotos ficam em `database/local/` (`biodex.json`, `photos/`), também ignorado pelo Git.
- **No PC do Caio (Windows):** Node em `D:\Tools\nodejs`, repositório em `D:\UFCia\BioDex`. Para subir: `cd D:\UFCia\BioDex` e depois `node src/server/server.mjs`.
- **Em nuvem ou atrás de proxy:** pode ser preciso `NODE_USE_ENV_PROXY=1` e liberar `api.inaturalist.org` e `api.gbif.org` na rede.

### Verificado em 27/11/2026

- 17 de 17 testes passando.
- Teste real com o token do Caio, nesta branch, rodando na nuvem.
  - Foto de mandacaru: 1ª sugestão *Cereus jamacaru* (54,3), marcada "Na BioDex". Ao confirmar, foi registrada com +25 XP.
  - Foto de bem-te-vi: 1ª sugestão *Pitangus sulphuratus* (69,7), marcada "Na BioDex".
  - As duas fotos de teste eram fotos padrão do próprio iNaturalist, o que pode favorecer o modelo. **Falta testar com fotos tiradas pela equipe.**

## 5. Decisões tomadas em 27/11

- **Escopo antes de API e identidade visual.** BioDex = gamificação do aprendizado no estilo enciclopédia de monstros, unindo fauna e flora.
- **Grupos:** Vida aquática e marinha, aves, mamíferos, insetos, répteis, anfíbios, briófitas, pteridófitas e angiospermas. "Vida aquática" inclui caranguejo, siri, ostra, polvo e outros. Pode haver frutíferas.
- **Recorte Nordeste:**
  - Só espécies encontradas no Nordeste.
  - Poucos peixes e poucas aves, só as bem características da região.
  - Exóticas que vivem soltas na região ficam, sinalizadas.
- **Raridade:** comum, incomum, raro e lendário.
  - Lendária = rara ou ameaçada na natureza, mas registrável por foto em zoológico, aquário ou jardim botânico.
  - **Regra do Caio:** uma espécie "de zoológico" só entra se houver fonte confirmando que aquele zoológico tem a espécie. As fontes estão em `docs/species-scope-v2.md`.
  - Registro em cativeiro ou cultivo deve ganhar selo e não contar como ocorrência natural (ver seção 7).
- **Fluxo da página principal:** pedido do Caio, implementado como descrito na seção 2.
- **Regras do repositório:** valem as do `AGENTS.md` (branches `codex/` e `claude/`, PR em rascunho, merge só por pessoa, nada de token no Git).

## 6. Pendências e ajustes conhecidos

1. **XP por raridade:** o código usa 10/25/60/150. O documento de escopo da conversa usava bônus de 10/25/50/100. A dupla escolhe um e atualiza `RARITY` em `content/biodex-species.mjs`.
2. **Lista de espécies:** esta branch tem 104 espécies. A lista "v2" feita na conversa da nuvem tem 105 e difere em cerca de 33 espécies de cada lado (por exemplo, a nuvem tem peixe-boi-marinho, tartaruga-de-pente e guará; o PC tem seriema, jaguatirica e licuri). A lista do PC é a oficial por enquanto. A da nuvem está em `src/app/biodex/species.js`, na branch `claude/biodex-nordeste-prototipo`, se quiserem trocar alguma espécie.
3. **Fichas:** foram rascunhadas com ajuda de IA. Precisam de revisão humana (biólogo ou professor) antes do memorial ou de ir a público. O app já mostra esse aviso.
4. **Silhuetas:** são por tipo de corpo, não por espécie. Por exemplo, todos os caranguejos têm a mesma silhueta, o que ajuda pouco a adivinhar. Arte por espécie fica para depois.
5. **Instituições das lendárias:** os plantéis mudam. Confirmar com cada instituição antes de publicar. A fonte do macaco-prego-galego na Bica é um TCC.
6. **Pendência taxonômica:** *Commiphora* vs *Bursera leptophloeos* (umburana-de-cambão).
7. **Interface antiga removida:** decidir se o jogo de 12 plantas (`/api/game`) volta a ter tela ou se é aposentado.
8. **Revisão do Luiz:** `server.mjs`, `static.mjs` e `routes/biodex.mjs` são da frente de APIs e precisam de aprovação no PR.
9. **Hospedagem (G03):** hoje só roda local. Para um link público (banca, memorial), a dupla precisa escolher um serviço.

## 7. Ideias da versão paralela que podem ser aproveitadas

Estão na branch `claude/biodex-nordeste-prototipo` (pasta `src/app/biodex/`). Há também uma demonstração publicada pelo Caio.

- Campo opcional "seu palpite" antes da foto, valendo +5 XP se acertar. Liga com a etapa "hipótese" da missão.
- Caixa "foto feita em zoológico, aquário, jardim botânico ou de planta cultivada", que dá selo e não conta como ocorrência natural.
- Pistas do quiz que ficam visíveis na ficha da espécie não descoberta, na aba BioDex.
- Modo demonstração rotulado quando a API não responde, útil para apresentar sem token.

## 8. Prazo

Inscrição até **30/11/2026, 23h59 (Brasília)**. Prioridades: memorial, documentos, assinaturas, versão demonstrável congelada (tag) e capturas de tela.
