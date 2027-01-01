import { PRATA_RELEASE_REVISION } from './utils/prataReleaseRevision'
import { ALMG_RELEASE_REVISION } from './utils/almgReleaseRevision'
import { THEME_DEFAULT, THEME_KEY } from './utils/themeDefault'
import { FONT_DEFAULT, FONT_KEY, FONT_LEGACY_KEY, FONT_LARGE } from './utils/fontScale'
import agentRoutes from './content/agent-slugs.json'
// Static site (SSG) served from GitHub Pages and mirrored on Cloudflare R2.
const base = process.env.NUXT_APP_BASE_URL || '/Vulcan-Observatory/'
const brandImage = new URL('/icons/social-wolf.png', 'https://vulcao.org').href

// Applied before first paint: theme class (dark by default) and the "js" flag.
const boot = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');var d=t==='auto'?matchMedia('(prefers-color-scheme: dark)').matches:t==='light'?false:'${THEME_DEFAULT}'==='dark';var c=document.documentElement.classList;c.toggle('dark',d);c.toggle('light',!d);c.add('js');document.documentElement.style.colorScheme=d?'dark':'light';document.querySelectorAll('meta[name=theme-color]').forEach(function(m){m.content=d?'#0c0912':'#f6f1f4'});var f=Number(localStorage.getItem('${FONT_KEY}'));if(!(f>=.8&&f<=1.6)){var old=Number(localStorage.getItem('${FONT_LEGACY_KEY}'));f=old>=.8&&old<=1.6&&old!==1?old:${FONT_DEFAULT};localStorage.setItem('${FONT_KEY}',String(f))}document.documentElement.style.setProperty('--fs',f);c.toggle('fs-lg',f>=${FONT_LARGE})}catch(e){}})()`

// Bootstrap before the first paint, then reveal SSR content even if the app bundle fails.
const loadingBoot = `(function(){var root=document.documentElement;root.classList.add('vo-boot-loading');try{var l=localStorage.getItem('vo-lang');if(l==='en'||(l!=='pt'&&!/^pt/i.test(navigator.language||'pt')))root.dataset.voLoadingLang='en'}catch(e){}var limit=setTimeout(stop,10000);function stop(){if(!root.classList.contains('vo-boot-loading'))return;clearTimeout(limit);root.classList.remove('vo-boot-loading');delete root.dataset.voLoadingLang;window.dispatchEvent(new Event('vo:boot-revealed'))}window.addEventListener('vo:boot-ready',stop,{once:true});window.addEventListener('pagehide',stop,{once:true})})()`
// Keeps the PWA install prompt from the first moment. The browser fires it once per
// document and, on a returning visit, before the app hydrates; without this the install
// buttons had no event to call and only explained how to install.
const installBoot = `(function(){try{var k='__voInstallPrompt';window.addEventListener('beforeinstallprompt',function(e){try{e.preventDefault()}catch(_){}window[k]=e;try{window.dispatchEvent(new Event('vo:installprompt'))}catch(_){}});window.addEventListener('appinstalled',function(){window[k]=null;try{window.dispatchEvent(new Event('vo:appinstalled'))}catch(_){}})}catch(_){}})()`
const loadingPaint = 'html.vo-boot-loading,html.vo-boot-loading body{background:#090807!important}html.vo-boot-loading .app>:not(.vo-loading){visibility:hidden}html.vo-boot-loading .vo-loading{display:grid;position:fixed;inset:0;z-index:10000;background:#090807}'

export default defineNuxtConfig({
  compatibilityDate: '2025-05-01',
  devtools: { enabled: false },
  ssr: true,
  modules: ['@vueuse/nuxt'],
  // Visible links in the shared chrome and directories can otherwise fetch dozens of
  // unrelated route chunks on first load. Keep prefetch for pointer and keyboard intent.
  // Ilhas: o HTML sai igual do servidor (SEO e links diretos preservados) e a hidratação das
  // seções marcadas com hydrate-on-* espera a thread ociosa. Sem esta flag o atributo é ignorado
  // e o site hidrata tudo de uma vez - era o caso da /explorar, com 2.720 nós abaixo da dobra.
  experimental: { componentIslands: true, defaults: { nuxtLink: { prefetchOn: { visibility: false, interaction: true } } } },
  css: ['@fontsource/instrument-serif/400.css', '@fontsource/instrument-serif/400-italic.css', '@fontsource-variable/inter-tight', '@fontsource-variable/oswald', '~/assets/css/main.css'],
  app: {
    baseURL: base,
    head: {
      htmlAttrs: { lang: 'pt-BR', class: THEME_DEFAULT },
      title: 'Observatório do Vulcão · Planalto Alcalino',
      meta: [
        { name: 'description', content: 'O vulcão que ainda fala: mapa vivo, território, pessoas e água do Planalto Alcalino (Caldas, Poços de Caldas, Águas da Prata, Andradas, Santa Rita de Caldas, São João da Boa Vista, Ibitiúra de Minas, Bandeira do Sul, Divinolândia, Santo Antônio do Jardim, Botelhos, São Sebastião da Grama, Vargem Grande do Sul).' },
        { property: 'og:image', content: brandImage },
        { property: 'og:image:alt', content: 'Silhueta do lobo-guará do Observatório do Vulcão' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: brandImage },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#0c0912' },
        { name: 'color-scheme', content: 'dark light' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'Vulcão' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: base + 'favicon.svg' }, { rel: 'alternate icon', href: base + 'favicon.ico' }, { rel: 'manifest', href: base + 'manifest.json' }, { rel: 'apple-touch-icon', sizes: '180x180', href: base + 'icons/apple-touch-icon.png' }],
      style: [{ innerHTML: loadingPaint, tagPriority: 'critical' }],
      script: [{ innerHTML: installBoot, tagPriority: 'critical' }, { innerHTML: boot, tagPriority: 'critical' }, { innerHTML: loadingBoot, tagPriority: 'critical' }],
    },
  },
  runtimeConfig: { public: { googleClientId: process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID || '', sessionZipOrigin: process.env.NUXT_PUBLIC_SESSION_ZIP_ORIGIN || '', reelsIndexUrl: process.env.NUXT_PUBLIC_REELS_INDEX_URL || '', prataPublication: process.env.NUXT_PUBLIC_PRATA_PUBLICATION || PRATA_RELEASE_REVISION, prataMediaRoot: process.env.NUXT_PUBLIC_PRATA_MEDIA_ROOT || 'https://reels-archive-vulcao.earthguardians-host.workers.dev/api/reels/archive/', almgPublication: process.env.NUXT_PUBLIC_ALMG_PUBLICATION || ALMG_RELEASE_REVISION } },
  nitro: { devProxy: process.env.VO_DEV_API ? { '/api': { target: process.env.VO_DEV_API + '/api', changeOrigin: true } } : undefined, prerender: { routes: ['/', '/biblioteca', '/biblioteca/documentarios/prata-ativa', '/manifesto', '/diretorio', '/caldeira', '/vulcan', '/canais', '/historia', '/figuras', '/terras-raras', '/conta', '/focous', '/boletim', '/mapa', '/explorar', '/sobre', '/fontes', '/perguntas', '/soberania', '/privacidade', '/termos', '/jornal', '/videos', '/videos/10.12', '/videos/almg', '/videos/prata-ativa', '/radio', '/links', '/cameras', '/superficie-exposta', '/admin-superficie', '/contribuir', '/lugar', ...Object.values(agentRoutes.active).map((slug) => '/agente/' + slug), '/posts', '/post', '/pessoa', '/pessoas', '/oportunidades', '/editais', '/projetos', '/projetos/enviar', '/evento-12-dez', '/ferramentas', '/ferramentas/converter', '/ferramentas/audio', '/ferramentas/editor', '/ferramentas/docs', '/ferramentas/excalidraw', '/ferramentas/minipaint', '/ferramentas/pintura', '/ferramentas/photopea', '/ferramentas/reels', '/ferramentas/legendas', '/ferramentas/planilhas', '/ferramentas/apresentacoes', '/ferramentas/pdf', '/ferramentas/pdf-juntar', '/isso-me-afeta', '/leitor', '/boatos', '/agua-em-numeros', '/barragens', '/projeto', '/quem-bebe', '/curriculo', '/adicionar-pessoa', ...['caldas', 'pocos-de-caldas', 'aguas-da-prata', 'andradas', 'santa-rita-de-caldas', 'sao-joao-da-boa-vista', 'ibitiura-de-minas', 'bandeira-do-sul', 'divinolandia', 'santo-antonio-do-jardim', 'botelhos', 'sao-sebastiao-da-grama', 'vargem-grande-do-sul'].map((c) => '/municipio/' + c)], crawlLinks: false, ignore: ['/legacy'] } },
  // Editores do Vulcão: as URLs antigas das ferramentas viram /editor/*. O app em si continua
  // em /ferramentas/audio/app/ e /ferramentas/minipaint/v-<hash>/ (o pipeline publica ali).
  routeRules: {
    '/ferramentas/minipaint': { redirect: { to: '/ferramentas/editor/#pintura', statusCode: 301 } },
    '/ferramentas/reels': { redirect: { to: '/ferramentas/editor/#video', statusCode: 301 } },
    '/ferramentas/audio': { redirect: { to: '/ferramentas/editor/#audio', statusCode: 301 } },
  },
  hooks: {
    'build:manifest'(manifest) {
      // Every lazily imported chunk used to be marked for speculative prefetch, so each
      // page downloaded 26-32 extra chunks (~450 KB) that the first paint never used.
      // Route chunks are still prefetched on pointer/keyboard intent
      // (experimental.defaults.nuxtLink.prefetchOn above); anything else now loads the
      // moment a component actually imports it, which also covers pdf-lib on /boletim.
      for (const chunk of Object.values(manifest)) {
        if (chunk.isDynamicEntry) chunk.prefetch = false
      }
    },
    // Static hosts need real HTML files for direct profile links. Fetch only the
    // published directory at build time; the profile/CV data still loads live.
    async 'prerender:routes'(ctx) {
      const api = process.env.VO_PROFILE_INDEX_API || 'https://vulcan-preview.earthguardians-host.workers.dev'
      const response = await fetch(`${api.replace(/\/$/, '')}/api/people`, { signal: AbortSignal.timeout(12_000) })
      if (!response.ok) throw new Error(`Could not build public profile routes: HTTP ${response.status}`)
      const result = await response.json() as { people?: { slug?: string }[] }
      if (!Array.isArray(result.people)) throw new Error('Could not build public profile routes: missing people list')
      for (const { slug } of result.people) if (slug && /^[a-z0-9-]{1,80}$/.test(slug)) ctx.routes.add(`/pessoa/${slug}`)
    },
  },
  // tools-art/ são apps Vite próprios (build separado). Ficam fora do type-check do site:
  // o worker do ffmpeg.wasm traz `no-default-lib`, que derruba a lib DOM do programa inteiro.
  typescript: { strict: true, tsConfig: { exclude: ['../tools-art/**', '../public/**'] } },
})
