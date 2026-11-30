# BioDex Android 0.1.4 · consulta por foto no protótipo pessoal

A edição pessoal passa a usar o JWT validado do perfil quando a pessoa toca em **Registrar → Identificar** após escolher uma foto. O mesmo JWT salvo pela versão 0.1.3 pode ser usado até a expiração. As instruções para validar ou substituir o token estão na [v8](architecture-v8.md).

O APK faz a mesma consulta do protótipo Node, com `POST /v2/taxa/suggest`, JPEG em multipart, `source=visual`, idioma português e até cinco sugestões. O token segue no cabeçalho HTTPS. A prévia fica no aparelho até o toque em **Identificar**. O aluno compara as sugestões antes de registrar a descoberta localmente. [Contrato do iNaturalist](https://github.com/inaturalist/iNaturalistAPI/blob/main/openapi/paths/v2/taxa/suggest.js)

Na edição pessoal, um 401 pede outro token. Um 403 informa que o iNaturalist recusou a operação. Um 429 orienta aguardar. O app preserva a credencial em falhas de rede, recusa de acesso visual e limite de consultas. Uma resposta bem-sucedida à consulta individual comprova apenas aquele teste. A edição para distribuição com OAuth segue a configuração de acesso visual da equipe. [Orientação do provedor sobre usos por terceiros](https://forum.inaturalist.org/t/inaturalist-api-species-from-photograph/24686/3)

Compile a edição pessoal em `android` com `gradlew.bat assemblePersonal`. Os testes Android usam um perfil e uma foto sintéticos para verificar a habilitação do botão. Um transporte simulado verifica a montagem da requisição multipart, o uso do JWT do perfil, a interpretação dos candidatos e as respostas de erro.
