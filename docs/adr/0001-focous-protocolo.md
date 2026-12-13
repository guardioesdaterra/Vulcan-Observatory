# ADR 0001 — FOCOUS FEDIVERSO sobre Nostr, dentro do Observatório

Data: 2026-12-13 · Status: aceito

## Contexto

O Observatório já tem território, pessoas, posts, reels, jornal e coletas.
O que falta é a camada social soberana: identidade que não é conta alugada,
perfil e posts que sobrevivem a qualquer servidor, DMs E2EE e federação.
A conta Google e o banco atuais continuam servindo boletim e curadoria,
mas não podem ser a fundação da identidade — são pontos únicos de falha
corporativos e a identidade morreria com eles.

## Decisão

Protocolo base: **Nostr** (NIP-01 e NIPs relacionadas), integrado ao site
existente em `/focous`, sem repo nem cliente separados.

- Identidade = par de chaves secp256k1 do usuário (npub/nsec). Sem cadastro,
  sem servidor de contas, verificação por assinatura.
- Perfil = evento kind 0, post = kind 1, assinados no aparelho.
- A chave secreta fica só no navegador, cifrada num cofre local
  (PBKDF2-SHA256 + AES-GCM via WebCrypto). Nunca vai para servidor.
- Publicação direta do navegador para relays públicos gratuitos.
  Relay é cano burro e substituível: se um cai ou censura, os outros carregam.
- Biblioteca: `nostr-tools` (auditoria pública, sem dependência paga).

## Alternativas descartadas como base

- **ActivityPub**: identidade presa ao domínio da instância; migrar de
  servidor é migrar de identidade. Entra depois como ponte, não como base.
- **AT Protocol**: PDS e AppView concentram a operação na prática; a
  identidade depende de diretório. Ponte futura, não base.
- **libp2p/IPFS puro**: pesado no navegador, descoberta e persistência
  frágeis em aparelho fraco e conexão ruim. IPFS/Blossom entram para mídia.

## Consequências

- DMs E2EE usam NIP-17 (gift wrap) no ciclo próprio; grupos, NIP-29 com
  ressalvas documentadas quando chegar a hora.
- Mídia (foto/reel) vai para armazenamento endereçado por conteúdo
  (Blossom/IPFS, espelho R2 free tier), nunca como requisito pago.
- Pontes: RSS já existe nas coletas; ActivityPub e ATProto entram como
  importadores/exportadores, sem virar dependência.
- Quem já tem perfil no Observatório vincula o npub ao perfil existente;
  a curadoria territorial continua, a identidade passa a ser do usuário.
