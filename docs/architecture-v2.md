# BioDex — arquitetura v2

26/11/2026. Substitui a descrição operacional da v1, preservada para histórico. Motivo: implementar adaptadores de APIs e um fluxo local de pistas, hipótese, desbloqueio e coleção, conforme pedido do Luiz.

## Executar e verificar

Node.js 24, sem dependências externas:

```powershell
node src/server/server.mjs
node --test tests/backend.test.mjs tests/game.test.mjs tests/game-api.test.mjs tests/integrations.test.mjs
```

Servidor em `http://127.0.0.1:3001`. Não há interface gráfica nesta entrega.

## Arquivos e responsabilidades

| Caminho | Função |
| --- | --- |
| src/server/server.mjs | Montagem e roteamento HTTP |
| src/server/body.mjs | Limites do corpo e validação JSON |
| src/server/routes/game.mjs | Rotas de sessão, rodada e coleção |
| src/server/integrations/http.mjs | Timeout e erros seguros de serviços externos |
| src/server/integrations/inaturalist/client.mjs | Upload multipart e normalização de sugestões |
| src/server/integrations/gbif/client.mjs | Correspondência na taxonomia COL XR |
| src/modules/identification/service.mjs | Validação inicial da imagem |
| src/modules/identification/pipeline.mjs | Sugestões visuais enriquecidas por correspondência taxonômica |
| src/modules/taxonomy/service.mjs | Validação da consulta taxonômica |
| src/modules/learning/game.mjs | Pistas, hipóteses, desbloqueio e coleção em memória |
| content/plants-demo.mjs | Uma planta de demonstração; conteúdo pendente de revisão |

A coleção permanece junto ao estado do jogo nesta etapa para evitar sincronização duplicada. Persistência e extração do repositório de coleção ficam para a implementação do banco.

## Contrato HTTP proposto para revisão

| Método e rota | Entrada e resultado |
| --- | --- |
| GET /api/health | Saúde e configuração do identificador |
| POST /api/game/sessions | Retorna sessionId; sessão temporária local |
| POST /api/game/rounds | Inicia ou retoma rodada oculta |
| POST /api/game/rounds/:id/clue | Revela próxima pista |
| POST /api/game/rounds/:id/guess | JSON answer e justification; resposta correta desbloqueia ficha |
| GET /api/collection | Fichas desbloqueadas, XP e nível |
| POST /api/taxonomy | JSON scientificName e rank opcional; consulta real ao GBIF |
| POST /api/identification | Corpo binário JPEG/PNG/WebP, até 10 MiB; sugestões iNaturalist + correspondência GBIF |

Rodadas e coleção exigem cabeçalho `X-BioDex-Session` com o sessionId retornado. O identificador deve permanecer privado: funciona apenas como acesso a uma sessão local, sem conta autenticada. Reiniciar o servidor apaga sessões, coleção e XP. Não há banco, turmas ou revisão docente implementados.

Exemplo de hipótese: `{ "answer": "Mangueira", "justification": "As pistas sobre o fruto sustentam minha hipótese." }`.

Cada planta desbloqueada concede 20 XP uma única vez por sessão; nível aumenta a cada 100 XP. Regras propostas para demonstração, pendentes de acordo pedagógico. Não se pontua raridade ou certeza científica. O campo identificationState=educational_answer não é uma identificação científica revisada.

O backend não revela nome ou ID da planta antes de desbloquear. Silhueta e animações são trabalho posterior de interface. O catálogo inicial tem uma planta demonstrativa e não pretende oferecer um jogo completo ou dados locais validados.

## Integrações e evidências

- Merlin: referência para perguntas guiadas; nenhuma API do Merlin foi integrada. As pistas deste protótipo são conteúdo local.
- iNaturalist: adaptador implementado conforme POST /v2/taxa/suggest, source=visual, imagem multipart e autenticação JWT de usuário. Scores permanecem originais e não viram porcentagens de confiança. Sem credencial, a identificação retorna 503. Nenhuma identificação real autenticada foi executada.
- GBIF: consulta a /v2/species/match com checklistKey explícito do COL XR. Consulta pública real executada em 26/11/2026 para Mangifera indica: key 72SKV, matchType EXACT, rank SPECIES. Esta evidência não valida todos os nomes, ambiguidades ou grupos.
- Correspondências aproximadas, de nível diferente ou sinônimos sem referência aceita são marcadas como ambíguas. Falha de enriquecimento preserva os candidatos do iNaturalist.

O nome Species ainda aparece no caminho documentado de matching v2; a escolha foi confirmada em documentação oficial, não inferida a partir da API Species depreciada.

Para ativar a identificação local, fornecer INATURALIST_USER_JWT no ambiente do processo, obtido por fluxo autorizado. Não gravar valores no Git, enviar credenciais pelo chat ou compartilhar JWT entre usuários. O programa não carrega arquivos .env automaticamente. O fluxo OAuth de contas ainda não está implementado. Imagens aceitas são enviadas ao iNaturalist quando o provedor estiver configurado; não são salvas nem publicadas como observações.

Fontes oficiais consultadas:

- https://www.merlinbirds.org/
- https://api.inaturalist.org/v2/docs/
- https://github.com/inaturalist/iNaturalistAPI/blob/main/openapi/paths/v2/taxa/suggest.js
- https://github.com/inaturalist/iNaturalistAPI/blob/main/openapi/schema/request/taxa_suggest.js
- https://github.com/inaturalist/iNaturalistAPI/blob/main/openapi/schema/response/results_taxa_suggest.js
- https://techdocs.gbif.org/en/openapi/v2/taxon
- https://data-blog.gbif.org/post/catalogue-of-life-taxonomic-backbone/

## Revisão e limites

O pedido desta etapa inclui os módulos de jogo. Arquivos na frente do Caio alterados: src/modules/learning/game.mjs e content/plants-demo.mjs. Contratos de API e normalização são propostas para revisão das duas pessoas antes da integração com a interface. Não houve contato com Caio ou aprovação em nome dele.

Continuamos sem dependências instaladas, commits ou push nesta etapa. Operação restrita ao localhost: sem autenticação de contas, persistência, controle de abuso ou implantação pública. A assinatura inicial do upload não substitui decodificação completa nem remoção de metadados; não enviar fotos privadas nesta fase. Testes com respostas sintéticas de terceiros não comprovam integração real.
