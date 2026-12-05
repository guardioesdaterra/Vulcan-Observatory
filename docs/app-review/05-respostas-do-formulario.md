# Respostas para o formulário de App Review (escrever em inglês no formulário)

Permissão: instagram_business_basic. Cada permissão exige texto próprio.

## Usage description (How will your app use this permission?)
Vulcan Observatory is a public, non-profit directory of cultural collectives and environmental groups of the Alkaline Plateau in Brazil. Each collective can connect its own Instagram professional account with Instagram Login. We use instagram_business_basic to read, from that account only, the username and the account's recent media (image or thumbnail, caption, permalink, timestamp) and show those posts in the collective's card in the directory at https://guardioesdaterra.github.io/Vulcan-Observatory/. Without this permission collectives could not show their own posts without pasting every link by hand. We only read data of the account that granted access, only to display it back on our site, and we never post, message, or read comments. Media is cached for 15 minutes and the token is deleted when the user disconnects or removes the app in Instagram.

## How a reviewer can test (App Verification instructions, Web)
1. Open https://guardioesdaterra.github.io/Vulcan-Observatory/ and scroll to the section "Posts from collectives" (Diretório). [CONFIRMAR: URL final da seção.]
2. Click "Connect Instagram" on the collective card named "Test Collective" (id col-teste-coletivo-de-teste). [CRIAR este card de teste antes de enviar.]
3. Log in with an Instagram professional (Business or Creator) test account. Credentials for it go in the credentials field of the form (a dedicated test account, not a personal one).
4. Approve the permission "Access profile and media" on the Instagram consent screen.
5. You are redirected back to the site, which now shows the latest posts of the connected account in the card.
6. To disconnect, go to Instagram Settings, Apps and websites, and remove "Vulcan Observatory". Our deauthorize callback deletes the token.

## Data handling questions (base answers, conferir contra a tela)
- Who has access to the data: only the app admin(s) of the entity, through the server. Not shared with third parties other than infrastructure processors (Cloudflare).
- Purpose: displaying the user's own public posts on our directory. No advertising, no sale, no profiling, no model training.
- Data stored: username, account ID, access token, 15 minute media cache.
- Retention: until disconnect, app removal, or deletion request.
- Deletion: Data Deletion Request URL and Deauthorize Callback URL implemented, plus email.
- Country of processing: [CONFIRMAR: Cloudflare edge, global].

## Allowed usage statement
We use instagram_business_basic only to retrieve the profile and media of the Instagram professional account that granted the permission, to display that content to visitors of our site on behalf of that account owner.
