# AGENTS.md — BioDex

Regras para as duas pessoas da equipe e para a IA que cada uma usa. Vale para qualquer agente que abrir este repositório (Codex, Claude Code ou outro). Em caso de conflito, o que a dupla combinar por escrito numa Issue ou PR vence este arquivo, e este arquivo deve ser atualizado em seguida.

> **Versão 1 — 26/11/2026 — confirmada por Caio; aguardando revisão do Luiz Fernando.**
> Itens marcados com **[SUPOSIÇÃO]** ainda não foram confirmados e precisam do "ok" das duas pessoas antes de valer.

> **Exceção solicitada pelo proprietário em 30/11/2026.** É autorizada a criação inicial da branch `main` a partir do estado atual da branch `codex/android-quiz-pessoal`, incluindo as alterações de documentação desta solicitação, e sua definição como branch padrão no GitHub. Esta autorização vale somente para essa criação inicial. As alterações na interface e nos arquivos compartilhados permanecem sujeitas à revisão humana da equipe.

## 1. Quem é quem

| Pessoa | Conta GitHub | IA que usa | Prefixo de branch da IA |
|---|---|---|---|
| Luiz Fernando (chamado de "Luiz" ou "Fernando" nos docs) | `LuizSoares001` (dono do repositório) | ChatGPT / Codex (já citado em `CONTRIBUTING.md` e `docs/decisions-v1.md`) | `codex/` |
| Caio | **[SUPOSIÇÃO: preencher]** — convite de colaborador ainda pendente (G02) | Claude (Claude Code) | `claude/` |

Branches criadas pela própria pessoa, sem IA, usam `luiz/` ou `caio/`.

## 2. Divisão de responsabilidades

Segue a sugestão de `docs/collaboration-v1.md` ("uma pessoa conduz interface/missões; outra integra APIs/dados"). Divisão confirmada por Caio em 26/11/2026; falta o ok do Luiz Fernando.

### Luiz + Codex — APIs, dados e infraestrutura

Dono (pode editar livremente via PR):

- `src/server/integrations/inaturalist/` e `src/server/integrations/gbif/`
- `src/modules/identification/` e `src/modules/taxonomy/`
- `database/` (esquema e migrações)
- `.devcontainer/`, `.github/workflows/`, `.env.example` (só nomes, nunca valores)
- `docs/architecture-v1.md` e sucessores

Entregas no prazo (ver seção 7): G04 iniciar app e fixar dependências, G05 provar autenticação e sugestão do iNaturalist, G06 correspondência com GBIF, casos T05–T08 do plano de validação.

### Caio + Claude — interface, missão e conteúdo

Dono (pode editar livremente via PR):

- `src/app/` (páginas e telas; rotas de API em `src/app/api/` são da outra frente)
- `src/components/`
- `src/modules/observations/`, `src/modules/learning/`, `src/modules/collection/`, `src/modules/classrooms/`
- `content/` (fichas e atividades, com fonte, licença e revisor)
- `docs/vision-v1.md`, `docs/research-v1.md`, `docs/validation-v1.md` e sucessores

Entregas no prazo: G07 missão completa (observar → hipótese → foto → comparar sugestões → justificar → desafio → coleção → XP), modo demonstração rotulado com dados de exemplo enquanto o iNaturalist não estiver validado, casos T01–T04, T09 e T10.

### Compartilhado (exige revisão das duas pessoas)

- `AGENTS.md`, `CLAUDE.md`, `README.md`, `CONTRIBUTING.md`
- `package.json`, lockfile e qualquer arquivo de configuração na raiz (`tsconfig`, `next.config`, ESLint etc.)
- `docs/decisions-v1.md` (registro de decisões)
- Tipos e contratos entre as frentes — **[SUPOSIÇÃO]** `src/modules/*/types.ts` ou equivalente. O contrato das sugestões normalizadas (Candidate, TaxonMapping) é a fronteira entre as duas frentes: quem mudar avisa o outro antes.
- Escolha de licença, hospedagem e orçamento (G03)

### Fora do repositório (Drive / inscrição)

O memorial, documentos pessoais e assinaturas **não entram no GitHub**. **[SUPOSIÇÃO: divisão]** Caio + Claude redigem o memorial a partir de `docs/`; Luiz + Codex revisam a parte técnica; cada pessoa cuida dos próprios documentos e assinatura. A inscrição final é enviada por uma pessoa humana, nunca por uma IA.

## 3. Regras para os agentes (Codex e Claude)

Um agente **pode**:

- Ler qualquer arquivo do repositório.
- Criar branch com o seu prefixo (`codex/` ou `claude/`) e fazer commits nela.
- Editar as pastas da frente da sua pessoa.
- Abrir Pull Request como rascunho, preenchendo o template (`.github/pull_request_template.md`).
- Rodar comandos locais de build, lint e teste.

Um agente **só pode com pedido explícito da sua pessoa na conversa**:

- Fazer push para o GitHub.
- Marcar PR como pronto para revisão.
- Editar arquivo da outra frente ou da lista compartilhada (e deve dizer isso no PR).
- Adicionar ou atualizar dependência.

Um agente **nunca**:

- Faz commit ou push direto na `main`, salvo a criação inicial autorizada acima; faz merge, aprova PR ou força push (`--force`) em branch que não criou.
- Mexe numa branch com o prefixo do outro agente ou da outra pessoa.
- Inclui tokens, `.env`, JWT do iNaturalist, documentos pessoais, assinaturas, fotos privadas ou coordenadas sensíveis.
- Inventa resultado: teste não executado não é "aprovado", mock não é integração real, sugestão da IA não é identificação validada.
- Inventa endpoint por analogia (ex.: rotas GBIF Species depreciadas). Consulta a documentação oficial citada em `docs/architecture-v1.md`.
- Envia a inscrição, e-mails ou mensagens em nome da equipe.

Ao terminar uma tarefa, o agente diz o que mudou, como verificou e o que ficou pendente, nas palavras do template de PR.

## 4. Branches, PRs e revisão

1. Uma Issue por tarefa (template `Tarefa`), com responsável e critério de conclusão.
2. Branch curta por Issue: `<prefixo>/<numero-issue>-<descricao>`, ex.: `codex/12-inaturalist-auth`, `claude/15-tela-hipotese`.
3. `main` sempre demonstrável. Após a criação inicial autorizada acima, alterações entram por PR.
4. Revisão:
   - PR só na própria frente: a outra pessoa revisa; **[SUPOSIÇÃO]** até 30/11, se não houver revisão em 12 h, o autor pode integrar e avisar no PR.
   - PR que toca a outra frente ou arquivos compartilhados: precisa de aprovação explícita da outra pessoa, sem exceção.
   - Revisão por IA ajuda, mas não substitui a revisão humana.
5. Merge sempre feito por uma pessoa, com "squash" **[SUPOSIÇÃO]**.
6. Conflito entre branches: quem abriu o PR por último resolve, sem apagar o trabalho do outro.

## 5. Commits

- Pequenos e em português, no formato já usado: `tipo: descrição` (`docs:`, `feat:`, `fix:`, `test:`, `chore:`).
- Commit feito com IA leva a linha de coautoria que a ferramenta adiciona (ex.: `Co-Authored-By:`); não remover. Isso ajuda a declarar o uso de IA no memorial, como pede `docs/decisions-v1.md`.

## 6. Documentos

- Código: o Git guarda o histórico; não criar `arquivo-v2.ts`.
- Documentos em `docs/` e no Drive: v1, v2, v3 por mudança substantiva, preservando a versão anterior e registrando o motivo (regra de `CONTRIBUTING.md`).

## 7. Prioridades até 30/11/2026, 23h59 (Brasília)

**[SUPOSIÇÃO: ordem e datas]**

| Até | Luiz + Codex | Caio + Claude |
|---|---|---|
| 27/11 | G02 convite do Caio; G04 app Next.js iniciado | Revisar este AGENTS.md; esqueleto do memorial |
| 28/11 | G05 teste real do iNaturalist (ou registrar que não foi possível) | Telas da missão com modo demonstração rotulado |
| 29/11 | G06 GBIF ligado à missão | Coleção + XP; capturas para o memorial |
| 30/11 | Congelar versão demonstrada (tag) | Memorial final, documentos e assinaturas; envio pela pessoa responsável |

## 8. Para cada ferramenta

- **Codex** lê este `AGENTS.md` automaticamente.
- **Claude Code** lê `CLAUDE.md`. Criar um `CLAUDE.md` na raiz contendo só a linha `@AGENTS.md`, para as duas IAs seguirem as mesmas regras.
