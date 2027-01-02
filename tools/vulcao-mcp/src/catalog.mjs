/* What the MCP layer and the CLI know about the Vulcão tools.
 * Keep in step with src/agent/adapters/*.js: a command listed here must exist
 * in the page, and a command there must be listed here. */

export const TOOLS = {
  slides: {
    title: 'Vulcão Docs — Apresentações',
    appUrl: 'https://vulcao.org/ferramentas/vulcan-docs/app/?tool=apresentacoes&embed=1',
    page: 'vulcan-docs',
    runsOn: 'any',
    scopes: ['slides:deck:write'],
    commands: {
      'deck.list': { summary: 'list decks (id, title, slide count)' },
      'deck.get': { summary: 'read one deck', args: { id: 'deck id' } },
      'deck.create': { summary: 'create a deck', args: { title: 'string', slides: '[{bg}] optional' } },
      'deck.set': { summary: 'replace a deck with a full model', args: { deck: 'deck object' }, destructive: true },
      'deck.add_slide': { summary: 'append a slide', args: { deckId: 'id', bg: '#hex optional' } },
      'deck.add_text': { summary: 'add a text element', args: { deckId: 'id', slideId: 'id optional', text: 'string', size: 'number', bold: 'bool' } },
      'deck.remove': { summary: 'delete a deck', args: { id: 'deck id' }, destructive: true }
    }
  },
  sheets: {
    title: 'Planilhas',
    appUrl: 'https://vulcao.org/ferramentas/vulcan-docs/app/?tool=planilhas&embed=1',
    page: 'vulcan-docs',
    runsOn: 'any',
    scopes: ['sheets:write'],
    commands: {
      'sheet.get': { summary: 'read sheets and cells', args: { id: 'sheet id optional' } },
      'sheet.set_cells': { summary: 'write cells (values or formulas)', args: { sheetId: 'id optional', cells: { A1: '=SUM(B1:B4)' } } },
      'sheet.add': { summary: 'add an empty sheet', args: { name: 'string optional' } }
    }
  },
  excalidraw: {
    title: 'Excalidraw',
    appUrl: 'https://vulcao.org/ferramentas/excalidraw/app/?lng=pt-BR',
    page: 'excalidraw',
    runsOn: 'any',
    scopes: ['excalidraw:write'],
    commands: {
      'scene.get': { summary: 'read the scene' },
      'scene.set': { summary: 'replace the scene', args: { elements: 'element[]' }, destructive: true },
      'scene.add': { summary: 'append elements', args: { elements: 'element[]' } },
      'scene.clear': { summary: 'empty the scene', destructive: true },
      'el.rect': { summary: 'build a rectangle element', args: { x: 'n', y: 'n', width: 'n', height: 'n', fill: '#hex' } },
      'el.text': { summary: 'build a text element', args: { x: 'n', y: 'n', text: 'string', size: 'n' } },
      'el.arrow': { summary: 'build an arrow element', args: { x: 'n', y: 'n', dx: 'n', dy: 'n' } }
    }
  },
  pdf: {
    title: 'PDF — juntar e dividir',
    appUrl: 'https://vulcao.org/ferramentas/pdf-juntar/',
    page: 'pdf-juntar',
    scopes: ['pdf:edit'],
    commands: { 'pdf.merge': { summary: 'merge same-origin PDFs and return the result', args: { urls: 'string[]' } } }
  },
  'pdf-read': {
    title: 'Ler PDF',
    appUrl: 'https://vulcao.org/ferramentas/pdf/',
    page: 'pdf',
    scopes: ['pdf:edit'],
    commands: { 'pdf.open': { summary: 'open a PDF and report the page count', args: { url: 'string' } } }
  },
  converter: {
    title: 'Converter e cortar',
    appUrl: 'https://vulcao.org/ferramentas/converter/app/?embed=1',
    page: 'converter',
    scopes: ['converter:run'],
    commands: {
      convert: { summary: 'convert a same-origin media file', args: { url: 'string', format: 'MP3|MP4|WAV|OGG|M4A|WebM|GIF' } },
      status: { summary: 'read the status line' }
    }
  },
  subs: {
    title: 'Estúdio de legendas',
    appUrl: 'https://vulcao.org/ferramentas/legendas/',
    page: 'legendas',
    scopes: ['legendas:edit'],
    commands: {
      'subs.open': { summary: 'open a subtitle file (URL or raw text)', args: { url: 'string', text: 'string', name: 'string' } },
      'subs.get': { summary: 'read the open cue list' }
    }
  },
  reels: {
    title: 'Vulcão Edits (reels)',
    appUrl: 'https://vulcao.org/ferramentas/reels/app/?embed=1',
    page: 'reels',
    scopes: ['corta:edit'],
    commands: {
      'video.open': { summary: 'open a same-origin video', args: { url: 'string' } },
      'cuts.detect_silence': { summary: 'run silence detection' },
      'subs.detect': { summary: 'start topic + subtitle detection' }
    }
  },
  docs: {
    title: 'Vulcão Docs (textos)',
    appUrl: 'https://vulcao.org/ferramentas/vulcan-docs/app/?tool=docs&embed=1',
    page: 'vulcan-docs',
    scopes: ['docs:write'],
    commands: {
      'doc.read': { summary: 'read the open page (title and text)' },
      'doc.append': { summary: 'type text at the cursor', args: { text: 'string', newParagraph: 'bool' } },
      'doc.replace': { summary: 'replace the whole page text', args: { text: 'string' }, destructive: true }
    }
  },
  audio: {
    title: 'VULCÃO ÁUDIO',
    appUrl: 'https://vulcao.org/ferramentas/audio/app/',
    page: 'audio',
    scopes: ['estudio:edit'],
    commands: {
      status: { summary: 'engine state and whether the app exposes the open hook' },
      open: { summary: 'open an audio file (needs window.vulcaoHost.openFile)', args: { url: 'string', base64: 'string' } }
    }
  },
  dj: {
    title: 'DJ-VULCÃO',
    appUrl: 'https://vulcao.org/dj/convidado/desktop',
    page: 'dj',
    scopes: ['dj:control'],
    commands: {
      status: { summary: 'decks and what is loaded' },
      load: { summary: 'load a track into a deck (needs window.vulcaoHost.load)', args: { deck: 'A|B|C|D', url: 'string', base64: 'string' } },
      play: { summary: 'press play' },
      cue: { summary: 'press CUE' },
      record: { summary: 'toggle recording' }
    }
  },
  pintura: {
    title: 'Editor de imagem (miniPaint)',
    appUrl: 'https://vulcao.org/ferramentas/minipaint/app/',
    page: 'minipaint',
    scopes: ['pintura:edit'],
    commands: {
      'image.size': { summary: 'canvas size' },
      'image.open': { summary: 'open a same-origin image', args: { url: 'string' } },
      'image.export_png': { summary: 'export the canvas as PNG', args: { maxWidth: 'n optional' } }
    }
  }
};

/* Tools with no command surface yet, kept here so the gap is visible in
 * `vulcao commands` and in the MCP tool list. */
export const NOT_YET = {
  radio: { title: 'Rádio', appUrl: 'https://vulcao.org/radio', why: 'read-only index of stations; no editing actions to expose' }
};

/* Tools whose surface exists but whose file entry point still needs one small
 * hook inside the app. The command answers needs_host_hook until it lands. */
export const NEEDS_HOOK = {
  audio: 'window.vulcaoHost.openFile(file) — the engine imports through its Emscripten FS and an internal dialog handle',
  dj: 'window.vulcaoHost.load(deck, file) — the mixer is sandboxed and reacts only to its own drop/library code'
};

export const DESTRUCTIVE = new Set(
  Object.entries(TOOLS).flatMap(([tool, t]) =>
    Object.entries(t.commands).filter(([, c]) => c.destructive).map(([name]) => `${tool}.${name}`)
  )
);

export function allCommands() {
  const out = [];
  for (const [tool, t] of Object.entries(TOOLS)) {
    for (const [name, c] of Object.entries(t.commands)) {
      out.push({ name: `${tool}.${name}`, tool, command: name, scopes: t.scopes, summary: c.summary, args: c.args || {}, destructive: !!c.destructive });
    }
  }
  return out;
}
