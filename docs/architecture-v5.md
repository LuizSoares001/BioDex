# BioDex — experiência de coleção v5

26/11/2026. Evolução da v4 por pedido do Luiz: experiência inspirada em jogos de descoberta e coleção, com elementos originais do BioDex.

Adicionados: encontro com silhueta genérica, revelação animada, ilustrações vetoriais próprias, fichas numeradas, cartões bloqueados sem nomes, detalhes em diálogo, barra de XP e conquistas derivadas do progresso (1, 3 e 6 plantas). Numeração é calculada no backend e também funciona para registros anteriores. As ilustrações são estilizadas e não servem como evidência botânica. A silhueta oculta é genérica, não específica de cada espécie.

Arquivos: src/app/art.js contém desenhos vetoriais; index.html, style.css e app.js compõem a experiência. O serviço do jogo inclui dexNumber nos registros desbloqueados. Progresso, justificativa opcional e reconhecimento por fotografia foram preservados. Não há novos personagens, batalhas, geolocalização ou captura física de organismos.

Verificação: 11 testes aprovados; no navegador, progresso anterior recuperado com 100 XP e cinco fichas; abertura e fechamento da ficha da mangueira e cartão bloqueado da sexta planta conferidos. Sem dependências adicionadas, commit ou push. Interface e serviço de aprendizagem da frente do Caio alterados conforme pedido expresso; revisão humana continua necessária.
