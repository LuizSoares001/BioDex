# BioDex

O BioDex é um protótipo educativo sobre a biodiversidade do Nordeste brasileiro. Em uma coleção de 104 animais e plantas, a pessoa descobre espécies por meio de silhuetas e pistas, visita trilhas e contribui para um álbum compartilhado. A versão Android pessoal 0.2.1 inclui um tutorial de primeira abertura em português.

As fichas estão em rascunho e aguardam revisão biológica humana. Sugestões de identificação por foto precisam ser comparadas com as características da espécie.

## Como jogar

- **Espécies** reúne as cartas. Toque em uma silhueta, leia as pistas e escolha uma resposta. Acertos revelam a espécie e rendem XP. Filtros permitem escolher o estado da carta e o grupo de seres vivos.
- **Expedições** apresenta trilhas na Caatinga, no Manguezal e no Litoral. Cada acerto salva uma parada. Uma espécie já descoberta pode ser jogada como treino, sem XP adicional.
- **Turma** contém o álbum Mamíferos do Nordeste. Cole cartas já descobertas e troque códigos manualmente para compartilhar o progresso do álbum. A troca funciona offline.
- **Registrar com foto** permite comparar sugestões do iNaturalist e verificar se estão no catálogo do BioDex. O GBIF auxilia na correspondência taxonômica quando disponível.

O tutorial acompanha uma primeira descoberta e pode ser pulado, retomado ou revisto em **Perfil → Rever tutorial**. O [roteiro do tutorial](docs/tutorial-android-v1.md) descreve o percurso e os testes.

## Android

O aplicativo abre a coleção como visitante. Em **Perfil**, é possível criar uma conta local preservando o progresso do visitante ou entrar em outro perfil. Coleção, XP, fotos e contas são armazenados no aparelho. A desinstalação ou a perda do aparelho pode apagar esses dados.

O jogo, as trilhas, o álbum e o tutorial básico funcionam offline. Para identificação real por foto na variante pessoal, é necessário acesso à internet e um token pessoal do iNaturalist. Em **Espécies → Registrar com foto → Configurar iNaturalist**, abra a página oficial, entre na conta e copie o JWT ou o JSON com `api_token`. Volte ao aplicativo, cole o conteúdo no campo protegido e toque em **Validar e salvar**. Use o mesmo caminho para renovar um token expirado.

Ao identificar, o aplicativo envia a imagem sem metadados de localização ao iNaturalist e consulta o GBIF para enriquecer os nomes. A imagem não é publicada pelo BioDex. Escolha uma foto cujo envio esteja autorizado.

### Compilar e testar

São necessários JDK 17 e Android SDK com plataforma 35. Na pasta `android`, use o Gradle Wrapper. No Windows:

```powershell
.\gradlew.bat assemblePersonal
.\gradlew.bat assemblePersonalQa assemblePersonalQaAndroidTest lintPersonalQa -PtestBuildType=personalQa
```

O APK pessoal é gerado em `android/app/build/outputs/apk/personal/`. A variante `personalQa` tem identificador e armazenamento separados para testes. Os comandos de instrumentação e os resultados verificados estão no [roteiro do tutorial](docs/tutorial-android-v1.md).

## Executar no computador

O protótipo web requer Node.js 22 ou superior. Na raiz do repositório:

```bash
node --test tests/*.test.mjs
node scripts/demo-server.mjs
```

A demonstração abre em `http://127.0.0.1:3002` e apresenta sugestões de foto simuladas, identificadas na interface. Para executar o servidor com integração real, configure `INATURALIST_USER_JWT` localmente e execute `node src/server/server.mjs`. Ele usa `http://127.0.0.1:3001`. Consulte [`.env.example`](.env.example) para os nomes das configurações.

O arquivo `.env.local` e o diretório `database/local/` são ignorados pelo Git. Tokens, fotos privadas e dados pessoais devem permanecer fora do repositório.

## Organização

- `src/app/` contém a interface web usada também pelo Android.
- `src/modules/` reúne as regras de coleção, aprendizagem, identificação e taxonomia.
- `src/server/` contém o servidor e as integrações externas.
- `content/` contém o catálogo de espécies.
- `android/` contém o aplicativo nativo, armazenamento local e testes instrumentados.
- `tests/` contém os testes Node. `docs/` reúne decisões, arquitetura e relatórios.

As regras de colaboração estão em [AGENTS.md](AGENTS.md). O reconhecimento visual com token e foto reais ainda precisa de validação de ponta a ponta nesta versão. Os testes documentados de identificação utilizaram dados e serviços simulados.
