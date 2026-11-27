# BioDex — versão funcional local v3

26/11/2026. Evolução da v2: interface utilizável no navegador, catálogo com seis plantas de demonstração e persistência local. Mantém as versões anteriores como histórico.

## Usar

Na pasta BioDex-novo, execute `node src/server/server.mjs` e abra http://127.0.0.1:3001 . Não há instalação de dependências nem etapa de build.

O navegador inicia ou recupera uma sessão. Revele pistas, escreva o nome popular ou científico e uma justificativa de pelo menos dez caracteres. Uma hipótese correspondente à resposta desbloqueia a planta e concede 20 XP. A coleção mostra a justificativa e a referência taxonômica. Cada 100 XP aumenta o nível. Após seis desbloqueios, o catálogo fica completo. Há consulta opcional ao GBIF depois do desbloqueio; sua falha não impede o jogo.

## Organização adicionada

- src/app/index.html: estrutura da interface.
- src/app/style.css: estilos simples e responsivos.
- src/app/app.js: ações do navegador, sessão e renderização segura via textContent.
- src/server/static.mjs: serve apenas os três arquivos públicos permitidos.
- database/local-store.mjs: leitura e gravação do progresso com arquivo temporário e renomeação.
- database/local/progress.json: dados locais ignorados pelo Git; não editar durante a execução.
- tests/persistence.test.mjs: recuperação de rodada e progresso após reconstrução do jogo.

Sessões de teste usam memória por padrão. A execução normal usa disco. A chave da sessão fica no localStorage do navegador; outro perfil terá outra sessão. Não limpar os dados do navegador se quiser manter acesso ao progresso. Não abrir dois processos de servidor sobre o mesmo arquivo. Esta persistência é para desenvolvimento em uma única máquina, não para produção.

## Escopo e revisão

Nesta etapa, o usuário solicitou versão funcional sem investimento em identidade visual. Foram alteradas páginas, conteúdo e jogo da frente do Caio, conforme esse pedido; precisam da revisão humana prevista no AGENTS.md. A regra de pontos verifica presença da justificativa, sem avaliar automaticamente sua qualidade. Não há login, fotos, reconhecimento visual, turmas ou moderação docente nesta versão.

Catálogo: mangueira, goiabeira, coqueiro, girassol, mamoeiro e abacaxizeiro. Pistas autorais de demonstração e referências para consulta taxonômica; revisão botânica, pedagógica e licença do conteúdo continuam pendentes. Sem imagens externas.

## Verificação

Executar `node --test tests/backend.test.mjs tests/game.test.mjs tests/game-api.test.mjs tests/integrations.test.mjs tests/persistence.test.mjs`.

Verificação manual no navegador: revelar pista, enviar hipótese com justificativa, desbloquear mangueira, ganhar 20 XP, preencher coleção, consultar GBIF real com sucesso e recarregar preservando coleção/XP. A retomada após reinício foi verificada pelo teste de persistência. Nenhum commit ou envio nesta etapa.
