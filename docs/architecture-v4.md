# BioDex — fotografia e justificativa opcional v4

26/11/2026. Evolui v3 por pedido do Luiz: reconhecer imagens na interface e deixar a justificativa opcional. Documentos anteriores preservam o histórico, mas suas exigências de justificativa obrigatória não se aplicam mais.

## Implementado

- Formulário de fotografia com seleção JPEG, PNG ou WebP e prévia.
- Limite de arquivo de 10 MiB; o navegador decodifica e recodifica a imagem em JPEG com até 1600 pixels no maior lado, removendo os metadados originais antes do envio.
- Envio explícito ao backend e daí ao iNaturalist; imagem não é persistida nem publicada como observação.
- Estados de carregamento, indisponibilidade, falha, nenhum candidato e lista de sugestões com correspondência GBIF quando disponível.
- Ação para usar o nome científico sugerido como hipótese, sem desbloqueio automático ou validação científica.
- Justificativa opcional no formulário e na API; aceita texto vazio ou curto e mantém limite de 2000 caracteres.

O arquivo src/app/photo.js concentra a interação de fotografia. A disponibilidade inicial vem de /api/health; configurado não significa acesso validado. Se não há credencial, o upload permanece desativado com explicação. O jogo de pistas continua funcionando.

## Autenticação local para teste

O servidor carrega .env.local, ignorado pelo Git. Esse arquivo pode conter INATURALIST_USER_JWT obtido pelo próprio usuário em fluxo autorizado. Não colocar valor em .env.example, chat ou commit. Reiniciar o servidor após configurar. Sem credencial nesta entrega: nenhum reconhecimento real autenticado foi executado.

Para obter token manualmente, entrar em https://www.inaturalist.org e acessar https://www.inaturalist.org/users/api_token . Para automatização, cadastrar aplicação em https://www.inaturalist.org/oauth/applications e usar o fluxo Authorization Code/PKCE documentado em https://www.inaturalist.org/pages/api%2Breference . O backend troca autorização por token OAuth e usa GET /users/api_token com Authorization Bearer para obter JWT. A biblioteca oficial descreve esse fluxo em https://github.com/inaturalist/inaturalistjs . JWT tem duração limitada; o cliente não deve copiá-lo a cada uso na versão final.

Login BioDex e autorização iNaturalist são etapas diferentes. Um login próprio não autoriza acesso a uma conta iNaturalist. O fluxo OAuth e sua interface de conexão ainda precisam ser implementados e configurados com registro de aplicação. Nunca reutilizar o JWT de uma pessoa para todos os usuários. Autenticação bem-sucedida não substitui validação de acesso ao endpoint visual para o uso do BioDex.

## Verificação

Testes de justificativa omitida, vazia e curta. Teste HTTP de upload até adaptadores com respostas sintéticas, claramente separado de integração real. Os testes existentes de GBIF e fluxo do jogo continuam aplicáveis. Alterações de interface e jogo da frente do Caio feitas por pedido expresso do Luiz; revisão humana ainda necessária. Sem dependências, commit ou push.
