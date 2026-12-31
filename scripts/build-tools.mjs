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
  {dir: 'tools-art/converter', out: 'ferramentas/converter/app', nome: 'Converter e cortar', core: '@ffmpeg/core'},
  // Um build, três rotas: o app lê o caminho para saber se abre planilha,
  // apresentação ou documentos. O base do Vite é relativo por isso.
  {
    dir: 'tools-art/vulcan-docs',
    outs: ['ferramentas/planilhas/app', 'ferramentas/apresentacoes/app', 'ferramentas/docs-novo/app'],
    nome: 'Docs, Planilhas e Apresentações',
  },
  // Editor de áudio: desde 30/12 o app publicado em /ferramentas/audio/app/ é o
  // nosso build do Wavacity (public/ferramentas/audio/app), então o build do
  // tools-art/audio saiu daqui — ele apagava a pasta e voltava o editor antigo.
  {dir: 'tools-art/editor', out: 'ferramentas/editor/app', nome: 'Vulcão Editor'},
  {dir: 'tools-art/docs', out: 'ferramentas/docs/app', nome: 'Vulcão Docs'},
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
  const outs = app.outs ?? [app.out];
  const out = join(site, outs[0]);
  try { await access(join(source, 'package.json')); } catch { console.log(`sem ${app.dir}, pulando`); continue; }
  if (process.env.SKIP_INSTALL !== '1') await run(source, 'ci', '--ignore-scripts', '--no-audit', '--no-fund');
  await run(source, 'run', 'build');
  for (const rel of outs) {
    const destino = join(site, rel);
    await rm(destino, {recursive: true, force: true});
    await mkdir(destino, {recursive: true});
    await cp(join(source, 'dist'), destino, {recursive: true});
  }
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
  console.log(`${app.nome} incluído em ${outs.map((o) => `/${o}/`).join(', ')}.`);
}


// Nada é injetado nas três pré-construídas (Excalidraw, miniPaint, Corta):
// cada uma ganhou uma página do Nuxt com o SiteHeader de verdade e o app
// embutido em /ferramentas/<nome>/app/. A lista fica vazia de propósito.
const PREBUILT = [];
