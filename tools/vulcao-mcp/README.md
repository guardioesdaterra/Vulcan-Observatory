# vulcao-mcp

A scoped command surface for the Vulcão tools, so an agent can work on them the
way a person does: `vulcao.run("slides.deck.create", {title: "Relatório"})`.

Two pieces, no clicking through screens:

- **In the page** — `vulcao-agent.js` plus one adapter per tool. It gives each
  tool a small JSON command API (`vulcao.run`, `vulcao.commands`), refuses any
  command outside the active grant, and refuses grants that did not come from
  the person using the tool or from the local daemon.
- **On the PC** — `vulcao serve`, a daemon on `127.0.0.1` that the tab dials
  out to over a WebSocket. The page never opens a port. A CLI (`vulcao …`) and
  an MCP server sit on top of it, so Claude Code, opencode, OpenClaw and
  OpenBot can call the tools with no browser automation.

```
agent ──MCP(stdio)── vulcao-mcp ──HTTP 127.0.0.1── vulcao serve ──WS── browser tab
   └──CLI──────────────────────────────────────────┘                (vulcao.run)
```

Server-side work (decks stored on the server, the scope catalogue) goes
straight to the API with a `vk_` token; the browser side is for everything that
lives in the tab (editors, local files, exports).

## Install

```bash
npm install            # in this folder
node src/cli.mjs serve # prints the pairing token (also ~/.vulcao/token)
```

Open a tool page that has the runtime loaded, then pair it once from the
console of that tab:

```js
await vulcao.pair({ token: "<the token vulcao serve printed>" });
vulcao.grant();     // { scopes: [...], source: "daemon" }
vulcao.commands();  // every command this page accepts
```

From then on the tab reconnects by itself. `vulcao status` shows which tools
have a tab connected.

## Use it

```bash
vulcao commands
vulcao slides.deck.list
vulcao slides.deck.create --args '{"title":"Relatório","slides":[{"bg":"#141110"}]}'
vulcao excalidraw.scene.add --args '{"elements":[{"type":"rectangle","x":80,"y":80,"width":200,"height":120}]}'
vulcao pdf.pdf.merge --args '{"files":[{"base64":"JVBERi0...","name":"a.pdf"}]}'
```

Files: any command that opens a file takes `url` (same-origin) or
`base64` + `name` + `type`, so the agent can hand over a file from disk without
the person picking it in a dialog.

### MCP

```json
{
  "mcpServers": {
    "vulcao": { "command": "node", "args": ["/caminho/vulcao-mcp/src/server.mjs"] }
  }
}
```

Tools exposed: `vulcao_list`, `vulcao_run`, one per tool (`vulcao_slides`,
`vulcao_sheets`, `vulcao_excalidraw`, `vulcao_pdf`, `vulcao_pdf_read`,
`vulcao_converter`, `vulcao_subtitles`, `vulcao_reels`, `vulcao_pintura`) and
`vulcao_api` for server calls. Destructive commands (`deck.remove`,
`deck.set`, `scene.clear`, `scene.set`, `deck.delete`) refuse to run without
`confirm: true`.

OpenBot reads MCP servers: it runs a local MCP command and also accepts a
remote one by URL (Streamable HTTP + bearer). This server is the local kind.

## Security

- The daemon binds `127.0.0.1` only, and its WebSocket accepts an `Origin` of
  `https://vulcao.org` (plus localhost dev ports). Anything else is dropped
  before the handshake finishes.
- Both doors need the token in `~/.vulcao/token` (0600). The page stores it in
  its own localStorage after pairing; that is the trust boundary on the machine.
- In the page, a command runs only if its scope is in the grant, and the grant
  comes from a real click or from the paired daemon. A foreign origin cannot
  message its way in: the runtime ignores messages whose origin is not its own
  and whose source is not its same-origin parent.
- Chrome asks once for Local Network Access before a public page may reach
  `127.0.0.1`; the daemon answers the private-network preflight. Chrome 147
  extends that gate to WebSockets, which is why the page dials the daemon
  (permission prompt, then normal) instead of the daemon reaching into the tab.
- No token, cookie or other tool's data is readable through a command.

## What is proven, and how

Run against the live site on 2026-01-02, driving the real pages:

| Tool | Command | Result |
| --- | --- | --- |
| slides | `deck.create` + `deck.add_text` from a neutral tab | deck rendered: title, 2 slides, "Feito por um agente" |
| sheets | `sheet.set_cells` (A1 `=1+2`) | cell showed `3`, model `{"A1":{"v":"=1+2"}}` |
| excalidraw | `el.rect` + `el.text` + `scene.add` | rectangle and text drawn on the board |
| pdf | `pdf.merge` with two base64 PDFs | 834-byte PDF containing both pages |
| pdf-read | `pdf.open` | reader showed `1 / 1` for the opened file |
| converter | `convert` WAV → MP3 | 2.853-byte `audio/mpeg` in 1.4 s |
| subtitles | `subs.open` with SRT text | 2 cues parsed with timings |
| pintura | `image.open` + `export_png` | 640×480 → 964×588 image, 63 KB PNG out |
| reels | `video.open` | the app read the video (0:02) and enabled the cut buttons |
| docs | `doc.read` + `doc.append` | title read, text typed and rendered in the page |
| scopes | narrow grant | `sheets` command returned `scope_denied` |
| dj | `dj.load` with a generated WAV | the mixer library listed the new track (screenshot) |
| audio | `open` | still `needs_host_hook`: the hook is not published yet |

Transport and MCP: `test/daemon.test.mjs` (9 checks: token, origin, routing,
timeouts) and `test/mcp.test.mjs` (real MCP client: tools/list, calls, refusal
without `confirm`, and a live `/api/scopes` call returning the 12 scopes).

Not proven yet: a real browser tab talking to the local daemon end to end — the
cloud browser used for testing cannot reach this machine's `127.0.0.1`. On the
PC it is one command (`vulcao serve`, then `vulcao.pair` in the tab).

## Gaps

- **audio** (`/ferramentas/audio/app/`): the engine imports through its
  Emscripten FS and an internal dialog handle (`showFileDialog` does
  `FS.writeFile` then `ccall("OpenFileCallback", …)`). No public entry point, and
  a synthetic drop or click opens nothing. Needs `window.vulcaoHost.openFile(file)`
  in the app; until then `audio.open` answers `needs_host_hook` and `audio.status`
  works.
- **dj**: the shell exposes `window.vulcaoHost.load(deck, File)` and `dj.load` uses
  it (proven: the track shows up in the mixer's library). The call returns
  `{queued:true}` immediately because the mixer decodes on the main thread. The
  frame itself is sandboxed, so `dj-frame.js` has to be loaded inside it for
  `status`, `play`, `cue` and `record`.
- **docs** (`?tool=docs`): read and type work through the TipTap editor;
  creating pages and exporting have no command yet.
- **radio**: read-only index; nothing to expose.

## How the tests enable the surface

The runtime draws no interface at all: no button, no badge, nothing over the
page. For a real user gesture in tests, `test/enable-harness.js` arms a
one-shot transparent overlay: the next trusted click enables agent mode and the
overlay removes itself, so a screenshot before and after is identical. Checked
at 1440 and 390 on the DJ shell and on the Excalidraw board.

In normal use the tab pairs once with `vulcao.pair({token})` and reconnects by
itself; nothing is drawn then either.

## Layout

```
src/agent/vulcao-agent.js     in-page runtime (grants, scopes, daemon client)
src/agent/adapters/*.js       one per tool
src/daemon.mjs                local daemon (WS for tabs, HTTP for CLI/MCP)
src/cli.mjs                   vulcao serve | status | commands | <tool.command>
src/server.mjs                MCP server (stdio)
src/catalog.mjs               command catalogue, scopes, destructive list
src/api.mjs                   vk_ token calls to the Worker
docs/tools.md                 per-tool documentation (for llms.txt)
docs/patch-plan.md            the two lines each site page needs
test/                         transport and MCP tests, plus the enable harness
```
