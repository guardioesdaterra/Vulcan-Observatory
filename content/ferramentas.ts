// Ferramentas abertas: os forks do Observatório em github.com/VulcanObservatory.
// `tipo` diz por que uma ferramenta roda aqui ou só aponta para o original.
export type FerramentaCat = 'imagem' | 'doc' | 'video' | 'texto' | 'web' | 'privacidade' | 'listas'
export type FerramentaTipo = 'aqui' | 'servidor' | 'nativo' | 'extensao' | 'lista' | 'biblioteca' | 'app'

export type Ferramenta = {
  id: string
  nome: string
  repo: string
  up: string
  site?: string
  cat: FerramentaCat
  lic: string
  tipo: FerramentaTipo
  pt: string
  en: string
  aberto?: string
}

export const CATS: { id: FerramentaCat; pt: string; en: string }[] = [
  { id: 'imagem', pt: 'Imagem e design', en: 'Image and design' },
  { id: 'doc', pt: 'PDF e documentos', en: 'PDF and documents' },
  { id: 'video', pt: 'Vídeo e áudio', en: 'Video and audio' },
  { id: 'texto', pt: 'Texto e colaboração', en: 'Text and collaboration' },
  { id: 'web', pt: 'Web e dados', en: 'Web and data' },
  { id: 'privacidade', pt: 'Privacidade e rede', en: 'Privacy and network' },
  { id: 'listas', pt: 'Listas e referências', en: 'Lists and references' },
]

export const TIPOS: Record<FerramentaTipo, { pt: string; en: string; curtoPt: string; curtoEn: string }> = {
  aqui: { pt: 'Roda aqui, no vulcao.org. Nada é enviado a nenhum servidor: o arquivo fica no seu aparelho.', en: 'Runs here, on vulcao.org. Nothing is uploaded: your file stays on your device.', curtoPt: 'aqui', curtoEn: 'here' },
  app: { pt: 'Aplicativo web que precisa de um build próprio; o link vai para a versão oficial.', en: 'A web app that needs its own build; the link goes to the official version.', curtoPt: 'app web', curtoEn: 'web app' },
  servidor: { pt: 'Precisa de um servidor rodando (banco, contas, arquivos). Não cabe num site estático.', en: 'Needs a running server (database, accounts, files). It does not fit on a static site.', curtoPt: 'servidor', curtoEn: 'server' },
  nativo: { pt: 'Programa de linha de comando ou aplicativo de desktop. Roda no computador, não no navegador.', en: 'Command-line or desktop program. It runs on the computer, not in the browser.', curtoPt: 'programa', curtoEn: 'program' },
  extensao: { pt: 'Extensão de navegador: instala-se no Firefox, Chrome ou derivados.', en: 'Browser extension: installs in Firefox, Chrome or derivatives.', curtoPt: 'extensão', curtoEn: 'extension' },
  lista: { pt: 'Lista de referência mantida pela comunidade, sem programa para rodar.', en: 'A community-maintained reference list, with no program to run.', curtoPt: 'lista', curtoEn: 'list' },
  biblioteca: { pt: 'Biblioteca de código para quem programa; não tem tela própria.', en: 'A code library for developers; it has no screen of its own.', curtoPt: 'biblioteca', curtoEn: 'library' },
}

export const FERRAMENTAS: Ferramenta[] = [
  // Imagem e design
  { id: 'excalidraw', nome: 'Excalidraw', repo: 'excalidraw', up: 'excalidraw/excalidraw', site: 'https://excalidraw.com', cat: 'imagem', lic: 'MIT', tipo: 'aqui', aberto: '/ferramentas/excalidraw/', pt: 'Quadro branco de desenho à mão livre, com bibliotecas de formas, setas e exportação em PNG e SVG. Build do fork, sem o Firebase do projeto original: colaboração ao vivo e links de compartilhamento ficam desligados.', en: 'Freehand whiteboard with shape libraries, arrows and PNG/SVG export. Built from the fork without the original Firebase project, so live collaboration and share links are off.' },
  { id: 'minipaint', nome: 'miniPaint', repo: 'miniPaint', up: 'viliusle/miniPaint', site: 'https://viliusle.github.io/miniPaint/', cat: 'imagem', lic: 'MIT', tipo: 'aqui', aberto: '/ferramentas/editor/#pintura', pt: 'Editor de imagem com camadas, máscaras, filtros, seleção e exportação em vários formatos. Abre JPG, PNG, WEBP, GIF, PSD e AVIF.', en: 'Image editor with layers, masks, filters, selection and export. Opens JPG, PNG, WEBP, GIF, PSD and AVIF.' },
  { id: 'penpot', nome: 'Penpot', repo: 'penpot', up: 'penpot/penpot', site: 'https://penpot.app', cat: 'imagem', lic: 'MPL-2.0', tipo: 'servidor', pt: 'Plataforma de design e protótipo para equipes, com arquivos abertos e código aberto.', en: 'Design and prototyping platform for teams, with open files and open code.' },
  { id: 'fontsource', nome: 'Fontsource', repo: 'fontsource', up: 'fontsource/fontsource', site: 'https://fontsource.org', cat: 'imagem', lic: 'MIT', tipo: 'biblioteca', pt: 'Fontes abertas empacotadas para instalar por npm e servir do próprio site, sem CDN de terceiros.', en: 'Open fonts packaged to install by npm and serve from your own site, without a third-party CDN.' },
  { id: 'iconify', nome: 'Iconify', repo: 'iconify', up: 'iconify/iconify', site: 'https://iconify.design', cat: 'imagem', lic: 'MIT', tipo: 'biblioteca', pt: 'Mais de 200 mil ícones de dezenas de conjuntos, com uma sintaxe só.', en: 'Over 200,000 icons from dozens of sets, with one syntax.' },
  { id: 'motion-canvas', nome: 'Motion Canvas', repo: 'motion-canvas', up: 'motion-canvas/motion-canvas', site: 'https://motion-canvas.io', cat: 'imagem', lic: 'MIT', tipo: 'biblioteca', pt: 'Animar diagramas e explicações escrevendo código, com prévia quadro a quadro.', en: 'Animate diagrams and explanations by writing code, with a frame-by-frame preview.' },
  { id: 'awesome-design-tools', nome: 'Awesome Design Tools', repo: 'Awesome-Design-Tools', up: 'goabstract/Awesome-Design-Tools', cat: 'imagem', lic: 'MIT', tipo: 'lista', pt: 'Ferramentas e plugins de design para interface, tipografia, cor e protótipo.', en: 'Design tools and plugins for interface, typography, colour and prototyping.' },
  { id: 'awesome-design-systems', nome: 'Awesome Design Systems', repo: 'awesome-design-systems', up: 'alexpate/awesome-design-systems', cat: 'imagem', lic: 'Unlicense', tipo: 'lista', pt: 'Sistemas de design de empresas e governos, com código e documentação.', en: 'Design systems from companies and governments, with code and documentation.' },
  { id: 'design-resources', nome: 'Design resources for developers', repo: 'design-resources-for-developers', up: 'bradtraversy/design-resources-for-developers', cat: 'imagem', lic: 'MIT', tipo: 'lista', pt: 'Banco de recursos de design para quem programa: ícones, fontes, paletas, ilustrações.', en: 'A bank of design resources for developers: icons, fonts, palettes, illustrations.' },

  // PDF e documentos
  { id: 'pdf', nome: 'PDF.js', repo: 'pdf.js', up: 'mozilla/pdf.js', site: 'https://mozilla.github.io/pdf.js/', cat: 'doc', lic: 'Apache-2.0', tipo: 'aqui', aberto: '/ferramentas/pdf', pt: 'O leitor de PDF do Firefox, em JavaScript. Abre o arquivo do seu aparelho e não envia nada para fora.', en: 'Firefox\'s PDF reader, in JavaScript. It opens a file from your device and uploads nothing.' },
  { id: 'pdf-lib', nome: 'pdf-lib', repo: 'pdf-lib', up: 'Hopding/pdf-lib', site: 'https://pdf-lib.js.org', cat: 'doc', lic: 'MIT', tipo: 'aqui', aberto: '/ferramentas/pdf-juntar', pt: 'Criar e modificar PDF em JavaScript. Aqui ele junta vários arquivos num só e tira páginas de um PDF, no navegador. É também o que monta o boletim.', en: 'Create and modify PDF in JavaScript. Here it merges several files into one and takes pages out of a PDF, in the browser. It also builds the bulletin.' },
  { id: 'pagedjs', nome: 'Paged.js', repo: 'pagedjs', up: 'pagedjs/pagedjs', site: 'https://pagedjs.org', cat: 'doc', lic: 'MIT', tipo: 'biblioteca', pt: 'Pagina HTML em páginas de livro e gera PDF para impressão, com sumário e notas.', en: 'Paginates HTML into book pages and generates a print PDF, with table of contents and notes.' },
  { id: 'stirling-pdf', nome: 'Stirling PDF', repo: 'Stirling-PDF', up: 'Stirling-Tools/Stirling-PDF', site: 'https://stirling.com', cat: 'doc', lic: 'MIT', tipo: 'servidor', pt: 'Conjunto de ferramentas de PDF (juntar, dividir, OCR, comprimir, assinar) que roda no seu servidor.', en: 'A set of PDF tools (merge, split, OCR, compress, sign) that runs on your own server.' },
  { id: 'docuseal', nome: 'DocuSeal', repo: 'docuseal', up: 'docusealco/docuseal', site: 'https://www.docuseal.com', cat: 'doc', lic: 'AGPL-3.0', tipo: 'servidor', pt: 'Alternativa aberta ao DocuSign para criar, preencher e assinar documentos.', en: 'An open alternative to DocuSign for creating, filling and signing documents.' },
  { id: 'docx-editor', nome: 'SuperDoc', repo: 'docx-editor', up: 'superdoc-dev/superdoc', site: 'https://superdoc.dev', cat: 'doc', lic: 'AGPL-3.0', tipo: 'biblioteca', pt: 'Editor de DOCX no navegador, com SDK para revisar, preencher e editar documentos.', en: 'A DOCX editor in the browser, with an SDK to review, fill and edit documents.' },
  { id: 'paperless-ngx', nome: 'Paperless-ngx', repo: 'paperless-ngx', up: 'paperless-ngx/paperless-ngx', site: 'https://docs.paperless-ngx.com', cat: 'doc', lic: 'GPL-3.0', tipo: 'servidor', pt: 'Digitaliza, reconhece texto e arquiva documentos com busca; precisa de servidor.', en: 'Scans, runs OCR and archives documents with search; it needs a server.' },
  { id: 'pandoc', nome: 'Pandoc', repo: 'pandoc', up: 'jgm/pandoc', site: 'https://pandoc.org', cat: 'doc', lic: 'GPL-2.0', tipo: 'nativo', pt: 'Converte entre dezenas de formatos de texto: Markdown, DOCX, HTML, LaTeX, EPUB.', en: 'Converts between dozens of text formats: Markdown, DOCX, HTML, LaTeX, EPUB.' },
  { id: 'typst', nome: 'Typst', repo: 'typst', up: 'typst/typst', site: 'https://typst.app', cat: 'doc', lic: 'Apache-2.0', tipo: 'nativo', pt: 'Sistema de composição de texto moderno, alternativa mais simples ao LaTeX.', en: 'A modern typesetting system, a simpler alternative to LaTeX.' },
  { id: 'awesome-pdf', nome: 'Awesome PDF', repo: 'awesome-pdf', up: 'HugoRCD/awesome-pdf', cat: 'doc', lic: 'BSD-3-Clause', tipo: 'lista', pt: 'Tudo que existe em código aberto para ler, gerar e manipular PDF.', en: 'Everything open source for reading, generating and manipulating PDF.' },

  // Vídeo e áudio
  { id: 'opencut', nome: 'OpenCut', repo: 'OpenCut', up: 'OpenCut-app/OpenCut', site: 'https://opencut.app', cat: 'video', lic: 'MIT', tipo: 'app', pt: 'Editor de vídeo aberto no navegador, alternativa ao CapCut, com linha do tempo e legendas.', en: 'An open video editor in the browser, a CapCut alternative, with timeline and captions.' },
  { id: 'ffmpeg-wasm', nome: 'ffmpeg.wasm', repo: 'ffmpeg.wasm', up: 'ffmpegwasm/ffmpeg.wasm', site: 'https://ffmpegwasm.netlify.app', cat: 'video', lic: 'MIT', tipo: 'aqui', aberto: '/ferramentas/converter/', pt: 'FFmpeg compilado para WebAssembly. Aqui ele converte (MP4, WebM, GIF, MP3, M4A, WAV, OGG) e corta vídeo e áudio no navegador, sem enviar o arquivo a servidor nenhum. O motor é grande (cerca de 31 MB) e fica guardado no aparelho depois do primeiro uso.', en: 'FFmpeg compiled to WebAssembly. Here it converts (MP4, WebM, GIF, MP3, M4A, WAV, OGG) and cuts video and audio in the browser, uploading nothing. The engine is large (about 31 MB) and stays on the device after the first use.' },
  { id: 'auto-editor', nome: 'auto-editor', repo: 'auto-editor', up: 'WyattBlue/auto-editor', site: 'https://auto-editor.com', cat: 'video', lic: 'Unlicense', tipo: 'nativo', pt: 'Corta silêncios e trechos mortos de vídeo pela linha de comando, sem edição manual.', en: 'Cuts silence and dead air from video from the command line, with no manual editing.' },
  { id: 'demucs', nome: 'Demucs', repo: 'demucs', up: 'adefossez/demucs', cat: 'video', lic: 'MIT', tipo: 'nativo', pt: 'Separa voz, bateria, baixo e outros instrumentos de uma música, com modelo de IA rodando local.', en: 'Separates vocals, drums, bass and other instruments from a track, with an AI model running locally.' },
  { id: 'whisper-cpp', nome: 'whisper.cpp', repo: 'whisper.cpp', up: 'ggml-org/whisper.cpp', cat: 'video', lic: 'MIT', tipo: 'nativo', pt: 'Transcrição de áudio com o modelo Whisper em C++, rodando no próprio computador.', en: 'Audio transcription with the Whisper model in C++, running on your own computer.' },
  { id: 'wavesurfer', nome: 'wavesurfer.js', repo: 'wavesurfer.js', up: 'katspaugh/wavesurfer.js', site: 'https://wavesurfer.xyz', cat: 'video', lic: 'BSD-3-Clause', tipo: 'aqui', aberto: '/ferramentas/editor/#audio', pt: 'A forma de onda navegável que virou o editor de áudio do site: marque um trecho, apague, silencie, aplique fade, normalize e baixe em WAV. Tudo no navegador, sem enviar o arquivo.', en: 'The navigable waveform behind the site\'s audio editor: mark a section, delete, silence, fade, normalize and download as WAV. All in the browser, uploading nothing.' },
  { id: 'tone', nome: 'Tone.js', repo: 'Tone.js', up: 'Tonejs/Tone.js', site: 'https://tonejs.github.io', cat: 'video', lic: 'MIT', tipo: 'biblioteca', pt: 'Framework de áudio para fazer música e som interativo no navegador.', en: 'An audio framework for interactive music and sound in the browser.' },
  { id: 'navidrome', nome: 'Navidrome', repo: 'navidrome', up: 'navidrome/navidrome', site: 'https://www.navidrome.org', cat: 'video', lic: 'GPL-3.0', tipo: 'servidor', pt: 'Servidor de música pessoal com streaming e aplicativos para celular.', en: 'A personal music server with streaming and mobile apps.' },
  { id: 'awesome-audio-plugins', nome: 'Awesome audio plugins', repo: 'awesome-audio-plugins-dev', up: 'garebear99/awesome-audio-plugins-dev', cat: 'video', lic: 'CC0-1.0', tipo: 'lista', pt: 'Plugins de áudio gratuitos, DSP de código aberto e ferramentas para quem faz plugin.', en: 'Free audio plugins, open-source DSP and tools for plugin developers.' },

  // Texto e colaboração
  { id: 'hedgedoc', nome: 'HedgeDoc', repo: 'hedgedoc', up: 'hedgedoc/hedgedoc', site: 'https://hedgedoc.org', cat: 'texto', lic: 'AGPL-3.0', tipo: 'servidor', pt: 'Editor de Markdown colaborativo em tempo real; cada nota tem link e histórico.', en: 'A real-time collaborative Markdown editor; every note has a link and history.' },
  { id: 'cryptpad', nome: 'CryptPad', repo: 'cryptpad', up: 'cryptpad/cryptpad', site: 'https://cryptpad.org', cat: 'texto', lic: 'AGPL-3.0', tipo: 'servidor', pt: 'Suíte de escritório colaborativa com criptografia de ponta a ponta.', en: 'A collaborative office suite with end-to-end encryption.' },
  { id: 'blocknote', nome: 'BlockNote', repo: 'BlockNote', up: 'TypeCellOS/BlockNote', site: 'https://www.blocknotejs.org', cat: 'texto', lic: 'MPL-2.0', tipo: 'biblioteca', pt: 'Editor de texto em blocos no estilo Notion, para embutir em aplicações React.', en: 'A Notion-style block editor to embed in React applications.' },
  { id: 'yjs', nome: 'Yjs', repo: 'yjs', up: 'yjs/yjs', site: 'https://docs.yjs.dev', cat: 'texto', lic: 'MIT', tipo: 'biblioteca', pt: 'Estruturas de dados compartilhadas para edição colaborativa em tempo real.', en: 'Shared data structures for real-time collaborative editing.' },

  // Web e dados
  { id: 'public-apis', nome: 'Public APIs', repo: 'public-apis', up: 'public-apis/public-apis', cat: 'web', lic: 'MIT', tipo: 'lista', pt: 'Lista de APIs públicas gratuitas por tema, com autenticação e limites de cada uma.', en: 'A list of free public APIs by topic, with each one\'s auth and limits.' },
  { id: 'openverse', nome: 'Openverse', repo: 'openverse', up: 'WordPress/openverse', site: 'https://openverse.org', cat: 'web', lic: 'MIT', tipo: 'servidor', pt: 'Busca de mídia com licença aberta (fotos, áudio, vídeo) do Creative Commons.', en: 'Search for openly licensed media (photos, audio, video) from Creative Commons.' },
  { id: 'interact', nome: 'interact.js', repo: 'interact.js', up: 'taye/interact.js', site: 'https://interactjs.io', cat: 'web', lic: 'MIT', tipo: 'biblioteca', pt: 'Arrastar, redimensionar e gestos de toque com inércia e encaixe.', en: 'Drag, resize and touch gestures with inertia and snapping.' },
  { id: 'sortable', nome: 'Sortable', repo: 'Sortable', up: 'SortableJS/Sortable', site: 'https://sortablejs.github.io/Sortable/', cat: 'web', lic: 'MIT', tipo: 'biblioteca', pt: 'Listas que se reordenam arrastando, com toque e teclado.', en: 'Lists that reorder by dragging, with touch and keyboard.' },
  { id: 'motion', nome: 'Motion', repo: 'motion', up: 'motiondivision/motion', site: 'https://motion.dev', cat: 'web', lic: 'MIT', tipo: 'biblioteca', pt: 'Biblioteca de animação para React e JavaScript, com gestos e transições.', en: 'An animation library for React and JavaScript, with gestures and transitions.' },

  // Privacidade e rede
  { id: 'adguardhome', nome: 'AdGuard Home', repo: 'AdGuardHome', up: 'AdguardTeam/AdGuardHome', site: 'https://adguard.com/adguard-home/overview.html', cat: 'privacidade', lic: 'GPL-3.0', tipo: 'servidor', pt: 'Bloqueador de anúncios e rastreadores para a rede inteira, por DNS.', en: 'A network-wide ad and tracker blocker, working over DNS.' },
  { id: 'ublock', nome: 'uBlock Origin', repo: 'uBlock', up: 'gorhill/uBlock', cat: 'privacidade', lic: 'GPL-3.0', tipo: 'extensao', pt: 'Bloqueador de anúncios e rastreadores leve para Firefox, Chrome e derivados.', en: 'A lightweight ad and tracker blocker for Firefox, Chrome and derivatives.' },
  { id: 'dns-blocklists', nome: 'DNS blocklists', repo: 'dns-blocklists', up: 'hagezi/dns-blocklists', cat: 'privacidade', lic: 'GPL-3.0', tipo: 'lista', pt: 'Listas de domínios de anúncio, rastreio e malware para bloquear no DNS.', en: 'Lists of ad, tracking and malware domains to block at the DNS level.' },
  { id: 'awesome-privacy', nome: 'Awesome Privacy', repo: 'awesome-privacy', up: 'pluja/awesome-privacy', site: 'https://awesome-privacy.xyz', cat: 'privacidade', lic: 'CC0-1.0', tipo: 'lista', pt: 'Serviços e programas que respeitam privacidade, e o que evitar em cada categoria.', en: 'Services and programs that respect privacy, and what to avoid in each category.' },

  // Listas e referências
  { id: 'awesome', nome: 'Awesome', repo: 'awesome', up: 'sindresorhus/awesome', cat: 'listas', lic: 'CC0-1.0', tipo: 'lista', pt: 'As listas "awesome" originais: um índice do que é bom e aberto em cada área.', en: 'The original "awesome" lists: an index of what is good and open in each field.' },
  { id: 'awesome-selfhosted', nome: 'Awesome Selfhosted', repo: 'awesome-selfhosted', up: 'awesome-selfhosted/awesome-selfhosted', site: 'https://awesome-selfhosted.net', cat: 'listas', lic: 'CC-BY-SA-3.0', tipo: 'lista', pt: 'Serviços que você pode rodar no seu próprio servidor em vez de usar um SaaS.', en: 'Services you can run on your own server instead of using a SaaS.' },
  { id: 'open-source-alternatives', nome: 'Open source alternatives', repo: 'open-source-alternatives', up: 'btw-so/open-source-alternatives', site: 'https://openalternative.co', cat: 'listas', lic: 'CC0-1.0', tipo: 'lista', pt: 'Alternativas abertas a programas pagos, por categoria.', en: 'Open alternatives to paid software, by category.' },
]
