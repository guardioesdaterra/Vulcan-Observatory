# ROADMAP — Observatório Vulcão + FOCOUS FEDIVERSO

Rolling na `master`: incrementos pequenos, funcionais, testados.
Cada ciclo termina com código + teste + prova + este arquivo e o
CHANGELOG atualizados.

## Feito

- Plataforma territorial: mapa vivo, treze municípios, pessoas, projetos,
  posts/reels, jornal automatizado, coletas diárias com fonte e licença.
- **FOCOUS ciclo 1 — identidade soberana** (`/focous`): criar/importar chave,
  cofre local cifrado, perfil kind 0 e post kind 1 assinados e publicados
  em relays abertos. ADR 0001 registra a escolha do protocolo.
- CI roda todos os testes do repo (scripts, utils e workers), não só dois.
- **FOCOUS ciclo 2 — feed e seguir**: leitura de posts dos relays com
  verificação de assinatura, nomes de perfil kind 0, seguir por npub
  (lista local + kind 3 assinado quando desbloqueado).
- **FOCOUS ciclo 3 — interação**: reações kind 7 com contagem dos relays
  e respostas kind 1 ligadas ao post pai, direto no feed.
- **FOCOUS ciclos 4–5**: vínculo de perfil por prova de posse (kind 30078),
  menções NIP-27 e notificações locais.
- **FOCOUS ciclo 6 — dentro do app**: `/focous` e `/conta` fundidos; login
  Google no onboarding e na conta gera a identidade com nome/foto do Google,
  cofre cifrado sincronizado no servidor (só o blob fechado, nsec em texto
  puro é recusada), índice público de todas as npubs do planalto
  (`/api/focous/npubs`, migration 059) e reels publicáveis como posts do
  fediverso (kind 22) com player vertical estilo Instagram no feed.
- **FOCOUS ciclo 4 — vínculo de perfil (prova de posse)**: evento kind 30078
  assinado pela chave apontando para o slug em `/pessoa/`, publicado nos
  relays, com verificação reutilizável (`parseProfileLink`). Prova posse da
  chave; o selo no diretório ainda depende de o backend registrar a npub
  no perfil de pessoa.

- **FOCOUS ciclo 5 — menções e notificações locais**: npub escrita num
  post/resposta vira p tag (NIP-27); a seção de notificações deriva
  menções, respostas e reações de eventos assinados que apontam para a
  sua chave, lidos direto dos relays. Sem servidor, sem índice nosso.

## Próximos ciclos, em ordem

1. **Selo no diretório**: backend registra a npub no perfil de pessoa
   (conferindo a prova de posse do ciclo 4) e o perfil exibe o selo.
   Ficou depois do ciclo 5 porque exige migration/deploy do backend,
   que só faz sentido com o push liberado.
2. **Mídia e reels**: upload endereçado por conteúdo (Blossom/IPFS,
   espelho R2), player vertical reaproveitando o de reels atual.
3. **DMs E2EE**: NIP-17 gift wrap, 1:1 primeiro, grupo depois.
4. **Pontes free**: exportar/importar RSS, ponte ActivityPub e ATProto
   sem depender de nenhuma como ponto único de falha.
5. **Cleanup contínuo**: tirar binário pesado do git (PDFs do jornal,
   mídia), um lockfile só, README sempre no estado real.

## Regras que não quebram

- `master` nunca quebrada: teste e build verdes antes do push.
- Nenhuma API paga como requisito, nenhum rastreador, segredo nunca em
  código, commit ou log.
- Chave do usuário nunca sai do aparelho; servidor nenhum guarda nsec.
