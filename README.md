# BioDex

Novo projeto de investigação da biodiversidade, iniciado do zero. Apenas a estrutura de pastas e as regras de colaboração foram preservadas; nenhum código, histórico ou dependência do projeto anterior foi importado.

## Responsabilidades

- Luiz + Codex: APIs (`src/app/api/`), integrações iNaturalist/GBIF, identificação, taxonomia, banco e infraestrutura.
- Caio + Claude: páginas, componentes, observações, aprendizagem, coleção, turmas e conteúdo.
- Compartilhado: regras, README, CONTRIBUTING, configurações, dependências e contratos entre as frentes; revisão das duas pessoas.

As regras completas e os itens ainda pendentes de confirmação estão em AGENTS.md. CLAUDE.md referencia esse mesmo arquivo.

## Estado atual (27/11/2026)

**Piloto Android.** O projeto em `android/` empacota as telas, o catálogo de 104 espécies e o quiz para uso no aparelho. O APK guarda perfis, coleção e XP localmente. A identificação por foto requer cadastro OAuth e confirmação de acesso ao reconhecimento visual para a BioDex. As instruções de instalação, compilação e configuração estão no [guia Android](docs/architecture-v7.md).

Há um protótipo executável no estilo Pokédex, sem dependências npm. Ele tem 104 espécies do Nordeste, registro por foto com o iNaturalist (e GBIF) e um quiz. Contexto completo, decisões e pendências: [docs/handoff-v1.md](docs/handoff-v1.md).

Requisito: Node.js 22 ou mais novo.

```bash
node --test tests/*.test.mjs     # testes
node src/server/server.mjs       # app real em http://127.0.0.1:3001 (precisa de INATURALIST_USER_JWT em .env.local)
node scripts/demo-server.mjs     # demonstração sem iNaturalist em http://127.0.0.1:3002
```

O `.env.local` e a pasta `database/local/` (progresso e fotos) são ignorados pelo Git. O token do iNaturalist nunca entra no repositório.
