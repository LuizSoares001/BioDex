# BioDex Android pessoal 0.1.6

## O que mudou

A coleção é a tela inicial. Tocar em uma silhueta desconhecida abre a rodada pelo identificador daquela ficha, inclusive quando a lista está filtrada. O acerto revela o nome e abre a ficha. Nas visitas seguintes, as espécies descobertas e as registradas com foto abrem suas respectivas fichas.

O botão **BioDex** volta à coleção. **A descobrir** filtra as silhuetas desconhecidas. **Registrar com foto** fica dentro da coleção. Ao reabrir o aplicativo com uma rodada em andamento, tocar na mesma silhueta recupera as pistas e as tentativas salvas.

## Como foi verificado

- Os 25 testes Node passaram, incluindo os percursos das 104 fichas.
- Os 12 testes instrumentados passaram no Galaxy S24. O teste da ficha 037 comparou a silhueta da linha com a imagem exibida na rodada, pediu uma pista, reabriu o aplicativo, retomou o quiz e conferiu a ficha revelada. Depois abriu a ficha 001 e conferiu a pista do caranguejo-uçá.
- Um perfil de teste no formato da 0.1.4 recuperou XP, foto, token sintético e rodada. Também foi verificado que tocar em uma espécie já registrada abre a ficha com seu nome.
- O Android Lint retornou zero erros e um aviso pelo uso de JavaScript na WebView local. A atualização pessoal foi instalada com `adb install -r`. O S24 confirmou a versão 0.1.6 e a abertura a frio. Os dois pacotes de teste foram removidos.

O APK está em `dist/android/BioDex-0.1.6-pessoal.apk`. SHA-256 do arquivo: `ef2ea573f3d1d1d5f669640349ab9ec346ca7c91400f48830e6ab8d997acd18e`.

## O que ficou pendente

A revisão de interface pelo Caio e o teste da identificação com foto e token reais seguem pendentes. Os testes de foto no aparelho usaram dados sintéticos.
