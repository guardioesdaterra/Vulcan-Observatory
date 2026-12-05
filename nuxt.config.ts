// Static site (SSG) served from GitHub Pages and mirrored on Cloudflare R2.
const base = process.env.NUXT_APP_BASE_URL || '/Vulcan-Observatory/'

export default defineNuxtConfig({
  compatibilityDate: '2025-05-01',
  ssr: true,
  modules: ['@vueuse/nuxt'],
  css: ['~/assets/css/main.css', 'maplibre-gl/dist/maplibre-gl.css'],
  app: {
    baseURL: base,
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'Observatório Vulcão · Planalto Alcalino',
      meta: [
        { name: 'description', content: 'Plataforma colaborativa do Planalto Alcalino: eventos, espaços culturais, nascentes, jornais, órgãos públicos e pesquisas.' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
    },
  },
  nitro: { prerender: { routes: ['/', '/mapa', '/explorar', '/sobre', '/fontes'], crawlLinks: false, ignore: ['/legacy'] } },
  typescript: { strict: true },
})
