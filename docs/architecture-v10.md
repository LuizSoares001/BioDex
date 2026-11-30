# BioDex Android pessoal 0.1.5

## O que mudou

A versão 0.1.5 parte da pessoal 0.1.4 em `ceb7dcb`. Em instalação nova, abrir o aplicativo leva direto ao quiz e cria um perfil no aparelho. Em uma atualização com perfis protegidos da 0.1.4, entre uma vez com o nome e a senha locais para continuar a coleção anterior. **Jogar sem login** abre uma coleção separada. **Perfil → Sair do perfil** permite trocar de pessoa. Quem desbloquear o aparelho poderá abrir o último perfil que ficou em uso.

Para preparar a brincadeira para outra pessoa, selecione um dos 69 animais ou uma das 35 plantas e toque em **Jogar com esta espécie**. O seletor volta à posição inicial e a rodada mostra a silhueta e a primeira pista. **Sortear espécie** escolhe entre as fichas ainda desconhecidas. Uma rodada em andamento é retomada na abertura seguinte. Na coleção, **Adivinhar esta espécie** usa a ficha que está na tela. Repetir uma descoberta permite praticar com zero XP adicional.

A versão anterior descartava o alvo ao abrir o quiz a partir de uma ficha. As rodadas novas começam pela curiosidade da própria ficha. Rodadas salvas pela 0.1.4 conservam a ordem original das pistas. Se as opções de uma rodada salva já não contiverem seu gabarito, o jogo oferece uma nova rodada e mantém a coleção e o XP.

Na comparação de fotos, cada sugestão recebe uma descrição em português ao lado do nome e do indicador de catálogo. Uma ficha correspondente fornece o habitat. Para um táxon externo, o app usa a categoria devolvida, o grupo do iNaturalist e, quando o GBIF encontra correspondência exata, a classificação. Por exemplo, uma sugestão no gênero *Felis* pode ser descrita como gênero de mamíferos da família Felidae. A ausência de classificação reduz o detalhe disponível. A criação da conta iNaturalist continua no site do serviço. **Perfil → Token pessoal iNaturalist** aceita um JWT ou o JSON da página oficial, tanto para vincular a conta quanto para renovar o token. [Grupos do iNaturalist](https://www.inaturalist.org/api) · [Correspondência taxonômica do GBIF](https://techdocs.gbif.org/en/data-processing/taxonomy-interpretation)

## Conferência das pistas e dos táxons

- A pista do tamanduá-mirim passou a destacar a cauda que se prende aos galhos e a pelagem em forma de colete. A do tamanduá-bandeira descreve como ele usa a cauda peluda ao dormir. As fichas do cachorro-do-mato, da onça-pintada e da jaguatirica receberam características que ajudam a distinguir as alternativas. [Tamanduá-mirim](https://www.zoo.df.gov.br/tamandua-mirim) · [Cachorro-do-mato](https://www.zoo.df.gov.br/cachorro-do-mato) · [Onça-pintada](https://www.zoo.df.gov.br/onca-pintada-2) · [Jaguatirica](https://www.zoo.df.gov.br/jaguatirica)
- A pista do galo-de-campina passou a descrever a plumagem. A frase anterior restringia sua ocorrência ao Nordeste. A do sagui destaca os tufos junto às orelhas e a do boto-cinza, a nadadeira triangular. [Galo-de-campina](https://zoo.df.gov.br/cardeal-do-nordeste) · [Sagui-de-tufo-branco](https://www.gov.br/iec/pt-br/centro-nacional-de-primatas/assuntos/guia-de-especies/sagui-do-tufo-branco-white-tufted-ear-marmoset-ing) · [Guia de cetáceos do ICMBio](https://www.gov.br/icmbio/pt-br/centrais-de-conteudo/publicacoes/publicacoes-diversas/fauna-e-flora/alteraao_guia_ilustrado_de_identificao_de_cetceos_e_sirnios_do_brasil_icmbio.cma2ed..pdf)
- A ostra apresenta uma valva aderida ao substrato, o sapo-cururu tem glândulas atrás dos olhos e os girinos de *Leptodactylus vastus* permanecem no ninho de espuma antes de chegar à poça. A correspondência da rã-pimenta deixou de aceitar *L. labyrinthicus* como sinônimo local. [Ostras de mangue, UFRB](https://ri.ufrb.edu.br/jspui/bitstream/123456789/2470/1/Diversidede_Genetica_Ostras_TCC_2019.pdf) · [Instituto Butantan](https://www.butantan.gov.br/noticias/sapo-ra-e-perereca-desvende-as-diferencas-e-os-mitos-de-cada-especie-) · [Estudo dos girinos](https://doi.org/10.11646/zootaxa.1529.1.5) · [Amphibian Species of the World](https://amphibiansoftheworld.amnh.org/Amphibia/Anura/Leptodactylidae/Leptodactylinae/Leptodactylus/Leptodactylus-vastus)
- A comparação por gênero ficou restrita às fichas cadastradas nesse nível, como *Sphagnum*. Uma sugestão de *Scinax* já não recebe a ficha da perereca-de-banheiro. Foram retirados atalhos que tratavam nomes diferentes como equivalentes, entre eles *Callinectes sapidus* e *C. danae*, *Octopus vulgaris* e *O. insularis*. Sinônimos com nome aceito confirmado pelo GBIF continuam utilizáveis.

## Como reproduzir

Na raiz, execute `node --test tests/*.test.mjs`. Na pasta `android`, compile o APK pessoal com `gradlew.bat assemblePersonal lintPersonal`. Para testar em aparelho, a variante `personalQa` usa outro identificador de aplicativo, banco, provedor de fotos e cofre.

```powershell
.\gradlew.bat assemblePersonalQa assemblePersonalQaAndroidTest -PtestBuildType=personalQa
adb install -r app/build/outputs/apk/personalQa/app-personalQa.apk
adb install -r app/build/outputs/apk/androidTest/personalQa/app-personalQa-androidTest.apk
adb shell am instrument -w br.biodex.nordeste.qa.test/androidx.test.runner.AndroidJUnitRunner
```

## Como foi verificado em 28/11/2026

| Ensaio | Resultado |
|---|---|
| Suíte Node | 25 testes aprovados. Dois percursos completos no adaptador Android, um manual e um aleatório, exercitaram as 104 fichas. Cada percurso conferiu 416 pistas, a silhueta, quatro alternativas distintas, uma tentativa errada e o gabarito de cada rodada. A repetição preservou o XP. |
| Tela, SQLite e Keystore | 12 testes instrumentados aprovados no Galaxy S24 SM-S921B. A WebView exibiu a seleção manual antes do sorteio, retomou a rodada escolhida e abriu o alvo da ficha. Uma base no formato da 0.1.4 recuperou os 42 XP, o registro com foto, o token sintético e as duas pistas já abertas após um único login. |
| Foto e token | As entradas de câmera e galeria receberam uma imagem sintética. A WebView exibiu uma sugestão do catálogo e outra de gênero externo com as respectivas descrições e indicadores. A suíte verificou o botão da página oficial e a substituição, a expiração e a recusa de credenciais com transporte simulado. |
| APK pessoal | Gradle montou a versão 0.1.5 (código 6). O certificado confere com o da 0.1.4. Cinco recursos do APK, incluindo o catálogo e os módulos de quiz e descrição, foram comparados byte a byte com a branch. O instalador atualizou o pacote pessoal do S24 com `adb install -r`. O Android confirmou a versão 0.1.5 e a abertura a frio. Os pacotes de teste foram removidos. |
| Lint | Zero erros e um aviso sobre a habilitação de JavaScript na WebView local. |

O APK pessoal está em `dist/android/BioDex-0.1.5-pessoal.apk`, com SHA-256 `9f73134b6a79a9c55cfbca63032dfb92e01935e9663372c9bc74c2729f05e350`. A instrumentação foi executada diretamente pelo ADB porque faltava um componente do executor de testes do Gradle no cache offline.

## O que ficou pendente

Faltam uma identificação de ponta a ponta com foto e token reais nesta versão e a revisão biológica humana das fichas. A verificação de preservação do conteúdo usou um perfil sintético. A coleção pessoal instalada no S24 ficou para conferência pelo titular.

## Responsabilidades e revisão

Trabalho local na branch `codex/android-quiz-pessoal`, a partir de `ceb7dcb`. A solicitação de Luiz abrangeu mudanças em `src/app/`, `src/modules/collection/` e `content/`, áreas de revisão do Caio. A dupla deve revisar também as mudanças Android e os campos de apresentação das sugestões. A vinculação a uma Issue e a revisão por PR ficam pendentes.
