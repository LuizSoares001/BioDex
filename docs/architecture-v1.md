# BioDex — arquitetura v1

26/11/2026. Nova implementação independente. Escopo autorizado: arquitetura e backend sem dependências externas. Sem frontend, banco, autenticação ou integração externa implementados.

## Execução local

Requer Node.js com módulos ES e test runner nativos.

Executar da raiz: `node src/server/server.mjs`.
Verificar: `node --test tests/backend.test.mjs`.

O servidor escuta apenas em `127.0.0.1:3001`. Não publicar esta base como serviço público: ainda não há autenticação nem limites por usuário.

## Rotas locais implementadas

- `GET /api/health`: informa saúde do processo e se um provedor foi configurado. Configuração não comprova validação científica nem acesso real.
- `POST /api/identification`: recebe bytes da imagem no corpo, com Content-Type image/jpeg, image/png ou image/webp; limite de 10 MiB. Verifica assinatura inicial, sem decodificar a imagem completa. Enquanto não houver provedor, retorna 503 com PROVIDER_NOT_CONFIGURED para entrada aceita.
- Erros usam `{ error: { code, message } }`. Não retornam detalhes internos.

As rotas acima pertencem ao BioDex, não representam endpoints de terceiros. O servidor não salva fotos, não envia dados e não publica observações.

## Organização e divisão

Luiz: servidor e rotas de API, integrações, identificação, taxonomia, database e infraestrutura. Caio: páginas, componentes, observações, aprendizagem, coleção, turmas e conteúdo. Configurações e contratos entre as frentes exigem revisão conjunta conforme AGENTS.md.

A separação será mantida em um único projeto, com frentes de trabalho distintas. Os estados desejados são sugestão automática, hipótese do estudante e revisão. Não equivalem entre si.

## Próximas decisões

1. Acordar contratos de sugestões e correspondência taxonômica com Caio, antes de criar tipos compartilhados.
2. Consultar documentação oficial e executar prova autorizada de acesso ao iNaturalist; nenhuma rota externa foi escolhida nesta implementação.
3. Consultar documentação Taxon do GBIF e definir correspondência com tratamento de ambiguidades.
4. Definir armazenamento privado, autenticação e esquema de dados.
5. Instalar framework apenas após autorização explícita para dependências e arquivos compartilhados.

Referências a consultar antes das integrações: https://api.inaturalist.org/v2/docs/ e https://techdocs.gbif.org/en/openapi/ . Estas referências não indicam integração executada.

## Colaboração local

Alterações ficam sem commit para revisão e uso pelo GitHub Desktop. Não há Issue remota para esta etapa local; a branch inicial permanece sem número de Issue. Nenhuma modificação no projeto legado.
