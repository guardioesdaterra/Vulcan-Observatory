import agentRoutes from './content/agent-slugs.json'
// Static site (SSG) served from GitHub Pages and mirrored on Cloudflare R2.
const base = process.env.NUXT_APP_BASE_URL || '/Vulcan-Observatory/'
const brandImage = new URL('/Vulcan-Observatory/icons/social-wolf.png', 'https://guardioesdaterra.github.io').href

// Applied before first paint: theme class (dark by default) and the "js" flag.
const boot = `(function(){try{var t=localStorage.getItem('vo-theme');var d=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);var c=document.documentElement.classList;c.toggle('dark',d);c.toggle('light',!d);c.add('js');var f=parseFloat(localStorage.getItem('vo-fs'));if(f>=.8&&f<=1.6)document.documentElement.style.setProperty('--fs',f);if(f>=1.25)c.add('fs-lg')}catch(e){}})()`

export default defineNuxtConfig({
  compatibilityDate: '2025-05-01',
  ssr: true,
  modules: ['@vueuse/nuxt'],
  css: ['@fontsource/instrument-serif/400.css', '@fontsource/instrument-serif/400-italic.css', '@fontsource-variable/inter-tight', '@fontsource-variable/oswald', '~/assets/css/main.css'],
  app: {
    baseURL: base,
    head: {
      htmlAttrs: { lang: 'pt-BR', class: 'light' },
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
        { name: 'theme-color', content: '#f6f1f4', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#0c0912', media: '(prefers-color-scheme: dark)' },
        { name: 'color-scheme', content: 'light dark' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'Vulcão' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: base + 'favicon.svg' }, { rel: 'alternate icon', href: base + 'favicon.ico' }, { rel: 'manifest', href: base + 'manifest.json' }, { rel: 'apple-touch-icon', sizes: '180x180', href: base + 'icons/apple-touch-icon.png' }],
      script: [{ innerHTML: boot, tagPriority: 'critical' }],
    },
  },
  runtimeConfig: { public: { googleClientId: process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID || '', sessionZipOrigin: process.env.NUXT_PUBLIC_SESSION_ZIP_ORIGIN || '' } },
  nitro: { devProxy: process.env.VO_DEV_API ? { '/api': { target: process.env.VO_DEV_API + '/api', changeOrigin: true }, '/Vulcan-Observatory/api': { target: process.env.VO_DEV_API + '/api', changeOrigin: true } } : undefined, prerender: { routes: ['/', '/conta', '/boletim', '/mapa', '/explorar', '/sobre', '/fontes', '/perguntas', '/soberania', '/privacidade', '/termos', '/jornal', '/videos', '/videos/10.12', '/cameras', '/superficie-exposta', '/admin-superficie', '/contribuir', '/lugar', ...Object.values(agentRoutes.active).map((slug) => '/agente/' + slug), '/posts', '/post', '/pessoa', '/pessoas', '/oportunidades', '/projetos', '/projetos/enviar', '/evento-12-dez', '/isso-me-afeta', '/leitor', '/boatos', '/agua-em-numeros', '/projeto', '/quem-bebe', '/curriculo', '/adicionar-pessoa', ...['caldas', 'pocos-de-caldas', 'aguas-da-prata', 'andradas', 'santa-rita-de-caldas', 'sao-joao-da-boa-vista', 'ibitiura-de-minas', 'bandeira-do-sul', 'divinolandia', 'santo-antonio-do-jardim', 'botelhos', 'sao-sebastiao-da-grama', 'vargem-grande-do-sul'].map((c) => '/municipio/' + c)], crawlLinks: false, ignore: ['/legacy'] } },
  hooks: {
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
  typescript: { strict: true },
})
