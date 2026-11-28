# BioDex no Android · versão 7

Esta versão acrescenta o piloto Android à base do PR 1, commit `d45290c`. A v6 e as instruções do protótipo Node continuam disponíveis. A base de conteúdo é o catálogo de 104 entradas da v2. Os pontos por raridade seguem o código do Caio.

## Instalar e usar

Transfira o APK piloto para um Android 9 ou superior e abra o arquivo. Se solicitado, permita a instalação pelo aplicativo que abriu o arquivo. Use uma versão atualizada da WebView do sistema. Abra **BioDex Nordeste**, crie seu perfil local com nome e senha de pelo menos oito caracteres e entre. O nome distingue maiúsculas e minúsculas. Na próxima abertura após o encerramento, use o mesmo perfil.

Na aba **Quiz**, acertar revela o nome e onde encontrar. O registro com foto exige que a pessoa compare e escolha uma sugestão. A aba **BioDex** mostra fichas, filtros, silhuetas e XP. Catálogo, quiz e coleção ficam disponíveis sem internet. As fichas ainda aguardam revisão humana.

Em **Perfil**, você pode conectar ou desconectar o iNaturalist, gerenciar autorizações no site, sair e excluir o perfil do aparelho. A exclusão pede confirmação e abrange as fotos e o progresso daquele aluno. Ao trocar de aluno, saia do perfil e confira qual conta está aberta no navegador antes de autorizar outra conexão. Desinstalar, limpar os dados ou perder o aparelho pode causar perda definitiva. A senha local não tem recuperação por e-mail.

## Implementação

A Activity Java abre o HTML/CSS/JS empacotado em uma origem HTTPS interna interceptada pela WebView. O nome de origem resolve dentro do aplicativo. Os recursos entram por uma lista explícita no Gradle. A ponte é criada após o login, vinculada a um único perfil e destruída ao sair. A Activity limita a navegação e os recursos acessíveis ao JavaScript. Os pedidos a iNaturalist e GBIF saem de código nativo por HTTPS, com destinos fixos, tempo limite e redirecionamento desativado. Links de referência abertos pelo aluno seguem para o navegador. [Conteúdo local em WebView](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content)

O adaptador `src/app/mobile.mjs` reutiliza `createBiodex`, o catálogo e a normalização taxonômica. Cada alteração confirmada grava um retrato do jogo no SQLite. O contador de revisão impede sobrescrita concorrente. A foto e a atualização da coleção entram na mesma transação. A imagem que ainda está em comparação é temporária. Fechar o processo antes de confirmar exige selecionar a foto novamente. Uma falha de GBIF preserva as sugestões visuais.

As senhas usam PBKDF2-HMAC-SHA256, salt aleatório individual de 128 bits e 600 mil iterações. Cada perfil tem um identificador aleatório, seu progresso e suas fotos. A FK com exclusão em cascata abrange as imagens. OAuth, JWT e tentativa PKCE ficam cifrados com AES-256-GCM e uma chave Android Keystore por perfil, com o identificador autenticado como dado associado. O JavaScript recebe uma indicação do vínculo. A câmera grava em cache privado por URI temporária com FileProvider. A galeria usa o seletor de documentos. A imagem é decodificada e regravada em JPEG sem EXIF. O manifesto desativa backup, com exclusões adicionais para nuvem e transferência entre aparelhos. [Keystore](https://developer.android.com/privacy-and-security/keystore) · [Backup do Android](https://developer.android.com/identity/data/autobackup)

## Habilitar OAuth e, separadamente, a identificação

1. Luiz solicita ou usa a habilitação de dono de aplicação e cadastra o BioDex como **cliente público** (opção confidencial desmarcada). O código atual do provedor verifica, para novos solicitantes comuns, conta criada há mais de dois meses e dez identificações melhoradoras em observações de outras pessoas no último mês. O pedido deve descrever a finalidade educativa. [Cadastro](https://www.inaturalist.org/oauth/applications) · [Critérios do provedor](https://github.com/inaturalist/inaturalist/blob/main/app/controllers/oauth_applications_controller.rb)
2. Cadastre o retorno exato `br.biodex.nordeste://oauth/callback`. Configure apenas o **Application ID público** em `inatClientId` para compilar. A primeira conexão abre o site oficial no navegador do sistema. A senha iNaturalist é digitada lá. O usuário precisa de uma conta iNaturalist para autorizar.
3. O aplicativo abre `/oauth/authorize` com `response_type=code`, PKCE S256 e `state` aleatório. O retorno é aceito para o perfil que iniciou a tentativa, com prazo local de dez minutos. A troca em `POST /oauth/token` inclui o código, o mesmo retorno e o verificador. A tentativa é consumida antes da troca. Um novo toque em conectar inicia outra tentativa. [Referência oficial](https://www.inaturalist.org/pages/api%2Breference)
4. `GET /users/api_token` com o token OAuth no cabeçalho Bearer obtém o JWT. O app considera a validade de até 24 horas, antecipa a renovação conforme `exp` e tenta uma vez com novo JWT se a consulta visual devolver 401. A configuração publicada do iNaturalist usa OAuth sem expiração programada e sem emissão de refresh token. Uma autorização revogada pode deixar de funcionar imediatamente. Uma falha de rede preserva o vínculo. A recusa da autorização ao obter JWT pede reconexão. **Desconectar** apaga a credencial local. **Gerenciar autorizações** abre a página oficial para a revogação pelo titular. [Recomendações oficiais](https://www.inaturalist.org/pages/api%2Brecommended%2Bpractices) · [Cliente oficial](https://github.com/inaturalist/inaturalistjs) · [Configuração OAuth](https://github.com/inaturalist/inaturalist/blob/main/config/initializers/doorkeeper.rb)
5. Luiz confirma com o iNaturalist a permissão **gratuita** para o uso educativo proposto e guarda a resposta. O contrato público descreve `POST /v2/taxa/suggest` por multipart, mas a equipe do serviço relata acesso visual seletivo para terceiros. Enquanto faltar confirmação, deixe `inatVisionApproved=false`. Se o serviço exigir pagamento, a identificação deve continuar indisponível neste projeto. Com a permissão, compile com `-PinatVisionApproved=true` e valide com uma foto própria e consentida. Compare as sugestões antes do registro. O app envia a foto saneada e parâmetros da consulta ao iNaturalist, e somente nomes científicos, rank e checklist ao GBIF. [Contrato da API visual](https://github.com/inaturalist/iNaturalistAPI/blob/main/openapi/paths/v2/taxa/suggest.js) · [Posição da equipe sobre o acesso](https://forum.inaturalist.org/t/inaturalist-api-species-from-photograph/24686/3) · [Práticas e limites](https://www.inaturalist.org/pages/developers) · [API de táxons do GBIF](https://techdocs.gbif.org/en/openapi/v2/taxon)

## Compilar no Windows

Na pasta `android`, com JDK 17 e SDK Android 35 (Build Tools 35.0.0), execute os comandos abaixo. O wrapper fixa Gradle 8.10.2 com SHA-256. O plugin Android é 8.8.2. AndroidX Core 1.13.1 fornece o FileProvider. AndroidX Test Runner 1.6.2 e Ext JUnit 1.2.1 atendem somente ao pacote de testes. O protótipo web mantém suas dependências originais. [Compatibilidade do plugin](https://developer.android.com/build/releases/agp-8-8-0-release-notes)

```powershell
.\gradlew.bat assemblePilot
.\gradlew.bat assemblePilot -PinatClientId=SEU_ID_PUBLICO
.\gradlew.bat lintDebug
.\gradlew.bat connectedDebugAndroidTest
```

Saída em `android/app/build/outputs/apk/pilot/app-pilot.apk`. A variante `pilot` desativa depuração do aplicativo e usa a chave local de teste do Android. Para atualizar mantendo o progresso, instale por cima com o mesmo ID de pacote e a mesma chave de assinatura, usando versão compatível. Trocar a chave impede a atualização direta. Preserve a chave fora do Git. A distribuição definitiva demanda uma chave de distribuição da equipe. [Assinatura Android](https://developer.android.com/studio/publish/app-signing)

## Revisão da dupla

### Verificação do piloto 0.1.1 em 27/11/2026

| Verificação | Evidência desta implementação |
|---|---|
| Pacote entregue | APK piloto, versão interna 2, mínimo API 28, alvo API 35. Assinatura APK v2 verificada. SHA-256 do arquivo `f4870f2e8c9fbd39ae4cf5249f8a8c4c8e0030eb2df62b0f5d9abb4ed33addc5`. |
| Aparelho físico | Galaxy S24 SM-S921B com Android 17. Instalação bem-sucedida, abertura a frio e sete testes instrumentados aprovados no piloto. O pacote auxiliar foi removido ao final. |
| Interface e progresso | O teste entra pela Activity, cria um perfil, verifica 104 linhas, responde ao quiz e volta a entrar. Outro ensaio cria uma descoberta na versão interna 1, instala a versão 2 sobre ela e confirma pelo login a descoberta e XP positivo. |
| SQLite e Keystore | Fotografia sintética e estado persistem após reabrir o banco. Revisão antiga é recusada. Segundo perfil não acessa as fotos nem as credenciais do primeiro. Exclusão remove foto e progresso. A cifragem e a leitura passaram no Keystore real do S24. |
| OAuth e JWT | O Android encaminhou o URI para a Activity. Troca de código, vínculo por perfil, cancelamento, estado inválido, repetição, renovação por prazo e por 401, recusa da autorização e falha de rede foram exercitados com transporte simulado. A equipe confirmou que ainda não tem cadastro público. |
| Câmera e galeria | O sistema resolveu os intents para a Câmera Samsung e o seletor Android. O teste percorreu os dois botões e chegou à prévia com resultados de Activity simulados. Uma imagem sintética passou pelo FileProvider, pelo redimensionamento e pela remoção de metadados no aparelho. Falta fotografar e escolher manualmente uma imagem própria da equipe. |
| Rede e identificação | Consulta pública real ao GBIF deu correspondência exata para mandacaru. O endpoint de JWT sem autenticação respondeu HTTP 401. Identificação sem candidatos e falha do GBIF foram verificadas com simulações. Login, renovação e identificação usando uma conta real aguardam cadastro e permissão de uso visual. O ensaio de indisponibilidade de rede foi simulado, mantendo as configurações de rede do S24. |
| Inspeção do piloto | Os recursos empacotados foram enumerados. A varredura do APK e dos logs disponíveis da UID não encontrou marcadores sintéticos, JWTs ou, no pacote, chaves privadas PEM. Android Lint terminou com zero erros e um alerta pelo uso de JavaScript na WebView local. |

A suíte Node cobre também uma falha de gravação seguida de nova tentativa, XP fora do catálogo e a rotulagem da demonstração. Para reproduzir, execute `node --test tests/*.test.mjs` na raiz e `gradlew.bat connectedDebugAndroidTest` em `android` com um dispositivo de teste autorizado. Os resultados anteriores ao PR 1 permanecem registrados no handoff.

### Responsáveis

Luiz responde por OAuth, HTTPS, armazenamento, build e evidência do teste de integração. Caio revisa as adaptações em `src/app/app.js`, `src/app/index.html`, o novo `src/app/mobile.mjs` e `src/modules/collection/biodex.mjs`. Ambos revisam o README, as dependências/configurações Android e a experiência de perfil. A interface de candidatos e os arquivos de conteúdo preservam os contratos existentes. Falta vincular uma Issue da equipe à branch local `codex/android-local`.
