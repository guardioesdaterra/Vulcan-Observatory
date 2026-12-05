# App Review da Meta para o Vulcan (camada A, Instagram Login)

Escopo pedido: acesso avançado (Advanced Access) para `instagram_business_basic`, para que coletivos conectem a própria conta profissional do Instagram sem precisar ser testers do app.

Fontes (docs da Meta lidas em 05/12/2026):
- App Review do Instagram: https://developers.facebook.com/docs/instagram-platform/app-review
- Guia de submissão: https://developers.facebook.com/docs/resp-plat-initiatives/individual-processes/app-review/submission-guide
- Processo de App Review e limites: https://developers.facebook.com/docs/resp-plat-initiatives/individual-processes/app-review
- Business Login for Instagram: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/business-login
- Callback de exclusão de dados: https://developers.facebook.com/docs/development/create-an-app/app-dashboard/data-deletion-callback/

## Antes de tudo: decisões e dados que só você tem

1. Existe uma entidade legal (associação, ONG, CNPJ, MEI) que será a dona do app? A Verificação de Empresa (Business Verification) confirma uma entidade legal e é exigida para acesso avançado. Pessoa física sem CNPJ provavelmente não passa. Se não houver entidade, a alternativa é ficar em Standard Access e cadastrar cada coletivo como tester (funciona, escala pouco).
2. Nome legal exato, endereço, telefone e site da entidade, iguais aos documentos.
3. Um e-mail de contato público (vai na política de privacidade) e um e-mail de desenvolvedor que você lê.
4. Conta pessoal do Facebook para ser admin do app e do portfólio empresarial.
5. Conta Cloudflare (para o Worker) e domínio ou subdomínio do Worker.

## Passo a passo

### 1. Conta de desenvolvedor e portfólio empresarial
1. Entrar em https://developers.facebook.com com o Facebook pessoal e concluir o registro (telefone).
2. Criar ou usar o Meta Business Portfolio em https://business.facebook.com com o nome legal da entidade.
3. Iniciar a Verificação de Empresa em Configurações de Negócio, Centro de Segurança. A Meta pede documentos que confirmem nome, endereço e telefone da empresa (por exemplo cartão CNPJ, contrato social ou estatuto, conta de luz ou extrato no nome da entidade) e confirma por e-mail de domínio, telefone ou código. A lista exata de documentos aceitos aparece na tela e pode variar por país; confirme lá. Prazo costuma ser de dias.

### 2. Criar o app
1. App Dashboard, Create App, tipo Business (outros), vincular ao portfólio verificado.
2. Adicionar o produto Instagram, "API setup with Instagram login". Anotar o Instagram App ID e o Instagram App Secret (o secret nunca vai em chat nem em repositório; eu peço por link de cofre).
3. Em "Set up Instagram business login", cadastrar a URL de redirecionamento OAuth: `https://<worker>.workers.dev/callback` (o Worker já está no repositório, branch feature/instagram-oembed, pasta worker/).
4. Em Settings, Basic: App Icon 1024x1024 sem marcas da Meta, URL da política de privacidade, URL dos termos, categoria, e-mail de contato, "Data Deletion Request URL" (`https://<worker>.workers.dev/delete`) e "Deauthorize Callback URL" (`.../deauthorize`). Os dois endpoints já estão no Worker.
5. App Purpose: "Clients" (o app serve contas que você não administra).

### 3. Deixar o app testável de fora
A Meta testa com contas próprias e rejeita a submissão inteira se não conseguir acessar o app. Então antes de enviar:
1. Worker implantado em HTTPS e site publicado com a seção de conexão.
2. Páginas públicas: política de privacidade, termos e exclusão de dados (textos nos arquivos 02, 03 e 04).
3. Fazer pelo menos 1 chamada de API bem-sucedida com `instagram_business_basic` nos últimos 30 dias antes de enviar (por exemplo conectar uma conta tester e carregar a mídia). O botão "Request advanced access" fica cinza até a chamada aparecer no log, o que leva até 2 dias.
4. Manter o app em modo Development até o fim da revisão. Mudar para Live antes disso quebra o uso por contas com função no app.

### 4. Enviar
1. Instagram, API setup with Instagram login, "Complete app review", Continue to app review (leva a App Review, Requests), botão Edit.
2. Pedir só `instagram_business_basic` (pedir só o necessário acelera).
3. Completar Business Verification se ainda pedir.
4. Responder as perguntas de tratamento de dados (arquivo 05 tem as respostas base).
5. Complete App Settings: ícone, política, categoria, e-mail.
6. App Verification: texto de instruções para o revisor (arquivo 05). Não coloque senha da sua conta pessoal; a Meta usa contas próprias. Se o fluxo exigir uma conta Instagram profissional de teste, crie uma conta dedicada e informe só por campo de credenciais do formulário.
7. Usage description da permissão (arquivo 05, texto próprio, sem copiar de outra permissão) e subir o screencast (arquivo 06).
8. Aceitar os Platform Onboarding Terms e Submit for Review. Decisão esperada em cerca de uma semana. Limites: até 3 submissões em andamento e 15 em 30 dias por desenvolvedor.
9. Depois de aprovado, colocar o app em Live. Há um Data Use Checkup anual.

## Lista só sua (eu não faço nada disso por você)
- [ ] Decidir quem é a entidade legal e criar o portfólio empresarial.
- [ ] Enviar os documentos da Verificação de Empresa.
- [ ] Criar o app e me passar o Instagram App ID (não é segredo).
- [ ] Pôr o App Secret por link de cofre quando eu pedir.
- [ ] Enviar a submissão e aceitar os termos.
- [ ] Gravar o screencast com a sua conta (ou me dizer para gerar um roteiro com legendas e você só grava).
- [ ] Criar uma conta Instagram profissional de teste e adicionar como tester.

## Riscos
- Sem entidade legal, a Verificação de Empresa trava e o App Review não passa. Plano B: Standard Access com testers.
- Rejeição comum: screencast que não mostra o consentimento do usuário na tela da Meta e depois o uso do dado. O roteiro (arquivo 06) cobre isso.
- O uso permitido de `instagram_business_basic` é ler o perfil e a mídia da própria conta do usuário que autorizou. Nosso uso é esse: mostrar os posts de cada coletivo no diretório. Não vamos ler contas de terceiros por essa permissão.
