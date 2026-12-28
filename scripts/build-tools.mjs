// Ferramentas abertas do vulcao.org: builds locais, a partir dos forks em
// github.com/VulcanObservatory, copiados para dentro do site publicado.
// Cada app é uma pasta em tools-art/ com seu próprio package.json e build Vite.
// Nada de binário no git: o núcleo do ffmpeg.wasm vem do npm a cada build.
import {spawn} from 'node:child_process';
import {cp, mkdir, rm, readFile, writeFile, access} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const site = join(root, '.output/public');

const APPS = [
  {dir: 'tools-art/converter', out: 'ferramentas/converter', nome: 'Converter e cortar', core: '@ffmpeg/core'},
  {dir: 'tools-art/audio', out: 'ferramentas/audio', nome: 'Editor de áudio'},
  {dir: 'tools-art/editor', out: 'ferramentas/editor', nome: 'Vulcão Editor'},
  {dir: 'tools-art/docs', out: 'ferramentas/docs', nome: 'Vulcão Docs'},
];

const run = (cwd, ...args) => new Promise((resolve, reject) => {
  // o SuperDoc traz um pacote de 20 MB; sem heap maior o build morre com OOM
  const env = {...process.env, NODE_OPTIONS: [process.env.NODE_OPTIONS, '--max-old-space-size=4096'].filter(Boolean).join(' ')};
  const child = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, {cwd, stdio: 'inherit', shell: process.platform === 'win32', env});
  child.on('error', reject);
  child.on('exit', (code) => (code === 0 ? resolve() : reject(Error(`${cwd}: npm ${args.join(' ')} falhou (${code}).`))));
});

for (const app of (process.env.SKIP_APPS === '1' ? [] : APPS)) {
  const source = join(root, app.dir);
  const out = join(site, app.out);
  try { await access(join(source, 'package.json')); } catch { console.log(`sem ${app.dir}, pulando`); continue; }
  if (process.env.SKIP_INSTALL !== '1') await run(source, 'ci', '--ignore-scripts', '--no-audit', '--no-fund');
  await run(source, 'run', 'build');
  await rm(out, {recursive: true, force: true});
  await mkdir(out, {recursive: true});
  await cp(join(source, 'dist'), out, {recursive: true});
  // núcleo wasm do ffmpeg.wasm, direto do pacote npm (versão travada no lockfile)
  if (app.core) {
    const from = join(source, 'node_modules', app.core, 'dist/esm');
    await mkdir(join(out, 'core'), {recursive: true});
    await cp(join(from, 'ffmpeg-core.js'), join(out, 'core/ffmpeg-core.js'));
    await cp(join(from, 'ffmpeg-core.wasm'), join(out, 'core/ffmpeg-core.wasm'));
  }
  // licença do upstream junto do app publicado
  try { await cp(join(source, 'LICENSE-ffmpeg.txt'), join(out, 'LICENSE-ffmpeg.txt')); } catch {}
  // a página herda o idioma salvo pelo site, se houver
  const page = join(out, 'index.html');
  let html = await readFile(page, 'utf8');
  if (!html.includes('data-vulcao-route')) html = html.replace('</head>', '<link rel="canonical" href="https://vulcao.org/' + app.out + '/"></head>');
  await writeFile(page, html);
  console.log(`${app.nome} incluído em /${app.out}/.`);
}


// Topo do site também nas ferramentas que já vêm prontas de outro build
// (Excalidraw, miniPaint, Corta): copia o módulo e injeta uma linha no HTML.
// Desligado por ora: nessas três o app ocupa a tela inteira e a barra flutuante
// cobre a barra de ferramentas deles (visto no Excalidraw e no miniPaint).
// O caminho certo é uma página do Nuxt com o SiteHeader de verdade e o app
// embutido abaixo dela; enquanto isso, fica vazio.
const PREBUILT = [];
async function injetarTopo() {
  const tema = join(root, 'tools-art/tema');
  const destino = join(site, 'ferramentas/_tema');
  await mkdir(destino, {recursive: true});
  await cp(join(tema, 'site-header.js'), join(destino, 'site-header.js'));
  await cp(join(tema, 'site-header.css'), join(destino, 'site-header.css'));
  const tag = '<link rel="stylesheet" href="/ferramentas/_tema/site-header.css">'
    + '<script type="module">import { montarHeader } from "/ferramentas/_tema/site-header.js"; montarHeader({ atual: "/ferramentas" });</script>'
    + '<style>html.has-site-header body { padding-top: 92px !important; }</style>';
  for (const pasta of PREBUILT) {
    const page = join(site, pasta, 'index.html');
    try {
      await access(page);
    } catch { continue; }
    let html = await readFile(page, 'utf8');
    if (html.includes('_tema/site-header.js')) continue;
    html = html.includes('</head>') ? html.replace('</head>', tag + '</head>') : tag + html;
    await writeFile(page, html);
    console.log('topo do site em /' + pasta + '/.');
  }
}
await injetarTopo();
