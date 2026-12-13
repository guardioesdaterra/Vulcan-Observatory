# CHANGELOG

## 2026-12-13

- FOCOUS FEDIVERSO ciclo 1: página `/focous` com identidade soberana
  (criar/importar nsec, cofre local cifrado com PBKDF2 + AES-GCM),
  perfil e post assinados (kind 0/1) publicados em relays abertos.
  Núcleo em `utils/focous.mjs`, com testes. ADR 0001 e ROADMAP criados.
- FOCOUS entra na navegação (cabeçalho e busca de comandos) e no prerender.
- `pnpm test` agora roda todos os testes: scripts, utils e os 19 arquivos
  de teste dos workers. Antes rodava só dois arquivos.
- FOCOUS ciclo 2: feed lido direto dos relays (assinatura verificada,
  duplicado fora), nomes via kind 0 e seguir por npub com kind 3.
- FOCOUS ciclo 3: reações e respostas assinadas no feed, com contagem
  lida dos relays.
- FOCOUS ciclo 4: vínculo de perfil por prova de posse — evento kind 30078
  assinado apontando para o slug de pessoa, com verificação no núcleo.
- FOCOUS ciclo 5: menções por npub no texto (p tag) e notificações
  locais (menções, respostas, reações) derivadas dos relays.
- Boletim: `build()` usa o relógio da execução, não o relógio de parede —
  a janela de notícias frescas não apodrece com o tempo e o teste volta
  a passar em qualquer data.
