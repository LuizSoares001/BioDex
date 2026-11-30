# BioDex Android 0.1.2 · token pessoal no protótipo local

A versão 8 acrescenta uma variante pessoal à [arquitetura Android v7](architecture-v7.md). Ela permite testar o vínculo da própria conta no celular antes do cadastro OAuth da equipe. Usa o mesmo pacote e esquema SQLite, preservando os perfis e o progresso na atualização assinada com a mesma chave.

## Usar no celular

1. Entre no perfil BioDex e toque em **Perfil → Token pessoal iNaturalist → Abrir página do token**.
2. No navegador, entre na sua conta no domínio oficial e copie o JWT ou a resposta JSON que contém `api_token`.
3. Volte ao BioDex, cole no campo protegido e toque em **Validar e salvar**. A validação exige internet e consulta a conta autenticada. Se o iNaturalist aceitar, o BioDex cifra a credencial no aparelho com a chave do perfil. A falha ao validar uma substituição preserva o token anterior.
4. Quando expirar, repita o mesmo caminho para obter outro. **Perfil → Remover token deste perfil** apaga a cópia local. O progresso continua disponível.

O campo recebe a colagem por ação da pessoa. O token fica no código nativo durante a validação e vai ao iNaturalist em cabeçalho HTTPS. A ponte da WebView recebe apenas o estado do vínculo. A vigência local considera a expiração declarada e o limite de 24 horas. A aceitação da credencial é verificada pelo provedor. [Práticas oficiais da API](https://www.inaturalist.org/pages/api%2Brecommended%2Bpractices) · [Definição de GET /v1/users/me](https://github.com/inaturalist/iNaturalistAPI/blob/main/lib/views/swagger_v1.yml.ejs)

## Build e identificação

Execute `gradlew.bat assemblePersonal` em `android`. A saída é `app/build/outputs/apk/personal/app-personal.apk`. A variante `pilot` continua usando OAuth com PKCE. A variante pessoal usa JWT manual e solicita a substituição quando ele expira ou é recusado com HTTP 401. Uma falha de rede permite repetir a consulta.

A entrega pessoal mantém a identificação por foto pendente de permissão de uso pela BioDex. O teste autenticado disponível é a consulta da própria conta. O fluxo de identificação com token manual utiliza o mesmo cliente visual da v7 quando a equipe tiver autorização. [Orientação do iNaturalist sobre o serviço visual](https://forum.inaturalist.org/t/inaturalist-api-species-from-photograph/24686/3)

## Revisão

Luiz responde pela variante pessoal, pelo vínculo nativo e pelos testes. As mudanças desta etapa ficam no projeto Android e na documentação de arquitetura. A configuração de compilação exige revisão da dupla. Os arquivos de interface web, catálogo e regras de XP mantêm a versão anterior.
