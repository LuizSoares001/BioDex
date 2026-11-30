# Tutorial de primeira abertura · BioDex Android pessoal 0.2.1

Roteiro da versão implementada sobre `d46620c`, na branch `codex/android-quiz-pessoal`. Cada instrução destaca um controle do jogo. O jogador pode usar Voltar, pular um passo ou retomar a orientação caso navegue para outra tela.

## Roteiro

| Momento | O que a pessoa faz | O que vê em seguida |
| --- | --- | --- |
| Primeira abertura | Em Espécies, toca em **Começar tutorial** ou **Pular**. No primeiro passo, toca em **Perfil**. | A coleção abre como visitante em uma instalação nova. O menu permite continuar assim, entrar ou criar conta. Criar a conta a partir do visitante preserva o progresso. |
| Coleção | Toca em **Filtrar → A descobrir → Animais → Mamíferos** e inverte **Raridade**. Abre a silhueta nº 037. | A rodada da própria carta abre com uma pista. **Pedir uma pista** mostra a próxima. Errar elimina a opção e atualiza o XP possível. Acertar revela o tamanduá-mirim e mostra o XP ganho. **Voltar à coleção** reencontra a carta selecionada. |
| Expedições | Entra em **Expedições → Caatinga**, observa as três marcas e toca em **Jogar desafio**. Responde e usa **Voltar à trilha**. Depois toca em **Manguezal** e em **Litoral**. | O acerto salva a parada. Na primeira parada da Caatinga, quem já descobriu a nº 037 joga em treino por zero XP. A visita aos outros destinos termina no mapa. |
| Turma | Abre **Turma → Contribuir com uma carta**, cola a nº 037 em **Mamíferos do Nordeste** e toca em **Ver turma → Copiar código**. | O álbum mostra a carta colada. O campo **Código recebido** e o botão **Usar código** ficam no mesmo diálogo. A troca é manual e funciona offline. **Entendi** fecha o diálogo e continua sem outro jogador. |
| iNaturalist | Volta a **Espécies → Registrar com foto**. Escolhe **Configurar agora** ou **Fazer depois**. No diálogo nativo, **Abrir página do token** leva ao site oficial. | A pessoa entra no iNaturalist, copia o JWT ou o JSON com `api_token`, volta ao BioDex, cola no campo protegido e toca em **Validar e salvar**. A renovação usa o mesmo diálogo. |
| Foto opcional | Com o serviço configurado e internet, escolhe uma imagem consentida da câmera ou galeria, confere a prévia e toca em **Identificar**. | As sugestões trazem os selos **Na BioDex** ou **Fora da BioDex**, conforme o resultado. **Sair sem registrar** descarta a tentativa e retorna à coleção. |
| Encerramento | Toca em **Começar a jogar**. Para repetir, abre **Perfil → Rever tutorial**. | Espécies fica disponível para jogo livre. O perfil conserva XP, cartas, fotos e avanço nas trilhas. |

## Retomada

O aplicativo salva o passo junto ao estado do perfil, na mesma fila de gravações da coleção. A retomada reabre o filtro, a rodada, o mapa, o álbum ou a tela de registro correspondente. Se a nº 037 já foi descoberta, o guia reabre a ficha. Se a carta já está colada ou a trilha concluída, segue para a próxima ação disponível. Pular um desafio dispensa as instruções que dependiam do seu acerto.

O tutorial funciona offline até o teste de identificação. A prévia da foto fica na memória. Se o sistema encerrar o aplicativo nessa etapa, a pessoa volta a escolher a imagem. O estado do tutorial guarda o passo, a ordem de raridade e, durante o desafio, o índice da parada.

## Como reproduzir

- Execute `node --test tests/*.test.mjs` na raiz.
- Com Chrome e Playwright disponíveis, execute `node tests/tutorial-touch.mjs <pasta-de-evidências>`. O teste injeta toques em uma tela de 360 × 740, usa os recursos locais do app e simula a ponte nativa. A pasta é opcional. O teste também passa com o navegador offline durante o percurso do jogo.
- Em `android`, execute `gradlew.bat assemblePersonal assemblePersonalQa assemblePersonalQaAndroidTest lintPersonalQa -PtestBuildType=personalQa`. No aparelho de teste, instale os APKs `personalQa` e `personalQaAndroidTest` e execute `adb shell am instrument -w br.biodex.nordeste.qa.test/androidx.test.runner.AndroidJUnitRunner`.
- O teste instrumentado do tutorial injeta eventos de toque na WebView e confere qual controle recebe cada toque. A suíte usa perfis descartáveis do pacote QA. O teste do navegador abre a página oficial e retorna à tarefa Android sem ler a página.
- Para testar o encerramento do processo, execute `ScreenTest#tutorialTouchAndResume` pelo runner com `-e tutorialPhase seed -e fixture <UUID>`, encerre apenas o pacote QA com `adb shell am force-stop br.biodex.nordeste.qa` e repita com `-e tutorialPhase verify` e o mesmo UUID. A segunda fase retoma a rodada e remove a conta de teste ao terminar.

## Resultados de 30/11/2026

- **Galaxy S24 (SM-S921B)**. O APK `br.biodex.nordeste.qa` abriu em Espécies como visitante. A suíte instrumentada passou nos 17 casos. O percurso guiado recebeu eventos de toque na WebView, retomou a rodada com duas pistas, revelou a nº 037, voltou da parada de treino, colou a carta e terminou em Espécies. A abertura da página de token usou o navegador externo do aparelho. O retorno ao aplicativo preservou o passo e o diálogo.
- **Foto e autenticação**. Os testes instrumentados usaram credenciais sintéticas e respostas controladas, inclusive recusa e expiração. A câmera e a galeria receberam uma imagem gerada pelo teste. O cancelamento manteve a prévia vazia. As duas sugestões simuladas foram exibidas com seus respectivos selos e com o aviso de simulação.
- **Reinício a frio no S24**. As duas fases passaram em processos separados, com `am force-stop` entre elas. Ao reabrir, a nº 037 continuava no quiz com duas pistas. A descoberta rendeu 8 XP, o treino manteve o total e o jogador terminou o tutorial na coleção.
- **Chrome com toque, 360 × 740**. O teste conferiu erro e acerto na mesma rodada, jogo offline, reinício durante o quiz, troca manual, teste opcional com foto, saída sem registrar e execução sobre um perfil com progresso anterior. As cinco capturas da entrega são desse ambiente.
- **Suíte Node e Android Lint**. Os 28 testes Node passaram. O lint da variante QA registrou zero erros e um aviso sobre JavaScript habilitado na WebView. Os recursos de interface dentro do APK QA foram comparados aos fontes por SHA-256.

## Responsabilidades e revisão

O pedido abrangeu a interface em `src/app/`, de responsabilidade de Caio, além do empacotamento e das telas de perfil e token do Android. A publicação segue o fluxo de revisão humana da dupla.
