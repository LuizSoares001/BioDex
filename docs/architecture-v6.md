# BioDex — catálogo de nativas do Nordeste v6

26/11/2026. Evolução da v5 por solicitação de ampliar as fichas e incluir apenas espécies nativas do Nordeste.

## Critério de inclusão

Ocorrência natural em pelo menos parte da região Nordeste, apoiada por fontes botânicas ou institucionais identificadas por ficha. Não se exige endemismo no Nordeste nem ocorrência em todos os nove estados. O recorte inclui Caatinga, Mata Atlântica e ambientes de transição. Registros isolados do GBIF ou cultivo em jardins não são usados, por si sós, como prova de origem nativa.

O catálogo passa de seis plantas de exemplo para doze espécies no recorte regional. O arquivo content/plants-demo.mjs foi substituído por content/plants-northeast.mjs. Nenhum código do projeto legado foi importado.

## Fichas

| Nº | Nome popular | Nome científico utilizado na fonte | Família | ID no GBIF/COL XR consultado |
| --- | --- | --- | --- | --- |
| 001 | Umbuzeiro | Spondias tuberosa | Anacardiaceae | 4Z9W9 |
| 002 | Mandacaru | Cereus jamacaru | Cactaceae | SXC7 |
| 003 | Carnaúba | Copernicia prunifera | Arecaceae | Y3LM |
| 004 | Cajueiro | Anacardium occidentale | Anacardiaceae | DB6H |
| 005 | Licuri | Syagrus coronata | Arecaceae | 7B67X |
| 006 | Catingueira | Cenostigma pyramidale | Fabaceae | 9CYDH |
| 007 | Jurema-preta | Mimosa tenuiflora | Fabaceae | 6RLRC |
| 008 | Macambira | Bromelia laciniosa | Bromeliaceae | NCFW |
| 009 | Pau-brasil | Paubrasilia echinata | Fabaceae | 9DGHT |
| 010 | Umburana-de-cambão | Commiphora leptophloeos | Burseraceae | NYG7 |
| 011 | Mangabeira | Hancornia speciosa | Apocynaceae | 3JJNP |
| 012 | Pitangueira | Eugenia uniflora | Myrtaceae | 3C6MH |

Cada ficha inclui três pistas, nomes alternativos, família, ambiente, contexto de ocorrência regional, descrição e fontes com finalidade e data de consulta. Os textos são paráfrases originais; nenhuma imagem ou texto integral de terceiros foi incorporado. A licença de distribuição dos textos do BioDex ainda depende da dupla. Revisão humana botânica e pedagógica continua pendente; consulta de fontes não equivale a essa revisão.

As referências completas estão em cada registro de content/plants-northeast.mjs e aparecem no diálogo da ficha desbloqueada. Fontes principais: monografias e fichas JBRJ/Flora do Brasil, Embrapa, CNCFlora, UFERSA, UFPR e estudos botânicos originais. Há fontes de anos diferentes; não se usa a data de consulta como data de atualização dessas publicações. Não se atribui estado de conservação com base em fontes antigas.

## Identidade taxonômica

As doze consultas reais ao adaptador GBIF retornaram correspondência em 26/11/2026, com checklistKey=7ddf754f-d193-4cc9-b351-99906754a03b. Isso comprova apenas resolução dos nomes na referência consultada, não origem geográfica, veracidade de fotografias ou validação científica de observações.

Para Commiphora leptophloeos, o GBIF/COL XR retornou um sinônimo associado ao nome aceito Bursera leptophloeos. Preserva-se o nome usado pela fonte Embrapa e registra-se a divergência na ficha. IDs são vinculados ao checklist e não substituem os IDs iNaturalist.

## Progresso e migração

Os registros do catálogo anterior permanecem no arquivo local e no snapshot, sem destruição do histórico. A coleção ativa filtra estritamente os IDs do catálogo atual; registros antigos não recebem número zero nem contam para concluir a nova coleção. archivedCount informa quantos ficaram fora do recorte. O XP já ganho é mantido. Rodadas antigas de espécies removidas não são retomadas; inicia-se uma espécie do catálogo novo. Numeradores e conquista de coleção completa usam o tamanho real do catálogo.

As seis plantas anteriores foram retiradas do catálogo ativo nesta seleção. Isso não é uma declaração de que todas são exóticas em toda parte do Nordeste: evita-se reaproveitá-las sem evidência específica suficiente para esta entrega.

O scanner iNaturalist permanece independente: suas sugestões visuais não comprovam origem nativa e não incluem automaticamente novas espécies no catálogo. Desbloqueios continuam restritos às doze espécies locais de conteúdo.

## Validação e colaboração

Treze testes passaram, incluindo fluxo completo das doze espécies, persistência, hipóteses opcionais e preservação do histórico após substituição do catálogo. testes/catalog.test.mjs verifica consistência estrutural, sem alegar validar a botânica por código. A conferência taxonômica foi executada separadamente na API real do GBIF.

Arquivos da frente do Caio alterados por pedido expresso do Luiz: conteúdo, interface, serviço de aprendizagem e testes relacionados. Revisão humana continua necessária. Sem dependências, commit ou push.
