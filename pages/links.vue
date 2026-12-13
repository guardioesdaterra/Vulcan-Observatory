<template>
  <main class="links-page">
    <PageHead :kicker="t('Índice')" :title="t('Todos os caminhos')" :lede="t('O Observatório inteiro em uma página: comece pela home, mergulhe nas frentes ou abra a sua cidade.')" />

    <NuxtLink to="/" class="lk-home">
      <span class="lk-home-kicker mono">OBSERVATÓRIO DO VULCÃO</span>
      <span class="lk-home-title serif">{{ t('Terra viva, água rara: o pulso do Planalto Alcalino') }}</span>
      <span class="lk-home-desc">{{ t('A home reúne o que está acontecendo agora — notícias, mapa, reels e as frentes abertas do território.') }}</span>
      <span class="lk-home-go mono">{{ t('Abrir a home') }} →</span>
    </NuxtLink>

    <section aria-labelledby="lk-feat-title">
      <h2 id="lk-feat-title" class="lk-h mono">{{ t('Frentes do Observatório') }}</h2>
      <ul class="lk-feat-grid">
        <li v-for="f in features" :key="f.to">
          <NuxtLink :to="f.to" class="lk-feat">
            <span class="lk-feat-title serif">{{ t(f.title) }}</span>
            <span class="lk-feat-desc">{{ t(f.desc) }}</span>
            <span class="lk-feat-arrow" aria-hidden="true">→</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section aria-labelledby="lk-cities-title" class="lk-cities">
      <h2 id="lk-cities-title" class="lk-h mono">{{ t('Cidades do planalto') }}</h2>
      <p class="lk-cities-lede">{{ t('Cada município tem uma página viva: água, espécies, cultura, notícias e a Câmara.') }}</p>
      <div class="lk-filter">
        <label class="lk-search">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>
          <input v-model="q" type="search" :placeholder="t('Buscar cidade')" :aria-label="t('Buscar cidade')" />
        </label>
        <div class="lk-chips" role="group" :aria-label="t('Filtrar por estado')">
          <button type="button" class="lk-chip mono" :class="{ on: uf === '' }" @click="uf = ''">{{ t('Todas') }}</button>
          <button v-for="u in ufs" :key="u" type="button" class="lk-chip mono" :class="{ on: uf === u }" @click="uf = uf === u ? '' : u">{{ u }}</button>
        </div>
      </div>
      <ul class="lk-city-grid">
        <li v-for="c in cities" :key="c.slug">
          <NuxtLink :to="'/municipio/' + c.slug" class="lk-city">
            <span class="lk-city-head">
              <span class="lk-city-name serif">{{ c.name }}</span>
              <span class="lk-city-uf mono">{{ c.uf }}</span>
            </span>
            <span class="lk-city-counts mono">
              <span v-if="c.counts.species">{{ cnt(c.counts.species, 'espécie', 'espécies') }}</span>
              <span v-if="c.counts.news">{{ cnt(c.counts.news, 'notícia', 'notícias') }}</span>
              <span v-if="c.counts.photos">{{ cnt(c.counts.photos, 'foto', 'fotos') }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
      <p v-if="data?.cities?.length && !cities.length" class="lk-empty mono">{{ t('Nenhuma cidade com esse nome — tente outra busca.') }}</p>
    </section>
  </main>
</template>

<script setup lang="ts">
const { t, locale } = useLocale()
useHead({ title: 'Links · Vulcan Observatory' })

const features = [
  { to: '/explorar', title: 'Explorar', desc: 'Os painéis vivos: camadas, recortes e números do planalto' },
  { to: '/mapa', title: 'Mapa', desc: 'O território inteiro em camadas interativas' },
  { to: '/videos', title: 'Vídeos', desc: 'Reels das sessões e das falas públicas, prontos para compartilhar' },
  { to: '/jornal', title: 'Jornal', desc: 'O acompanhamento editorial das pautas do planalto' },
  { to: '/boletim', title: 'Boletim', desc: 'O resumo diário, no seu ritmo' },
  { to: '/radio', title: 'Rádio', desc: 'O áudio do território, direto no navegador' },
  { to: '/fontes', title: 'Fontes', desc: 'Cada dado com origem, licença e data de coleta' },
  { to: '/soberania', title: 'Soberania', desc: 'Terras raras, água e a defesa do planalto em profundidade' },
  { to: '/contribuir', title: 'Contribuir', desc: 'Envie flagrantes, correções e pautas da sua cidade' },
]

type CityIdx = { cities: { slug: string; name: string; uf: string; counts: Record<string, number> }[] }
const base = useRuntimeConfig().app.baseURL
const { data } = await useFetch<CityIdx>(() => `${base}data/municipios/index.json`, { server: false, default: () => ({ cities: [] }) })
const q = ref('')
const uf = ref('')
const ufs = computed(() => [...new Set((data.value?.cities || []).map((c) => c.uf))].sort())
const cities = computed(() => {
  const needle = q.value.trim().toLocaleLowerCase('pt-BR')
  return (data.value?.cities || [])
    .filter((c) => (!uf.value || c.uf === uf.value) && (!needle || c.name.toLocaleLowerCase('pt-BR').includes(needle)))
    .sort((a, b) => a.name.localeCompare(b.name, locale.value === 'en' ? 'en-US' : 'pt-BR'))
})
const n = (v: number) => v.toLocaleString(locale.value === 'en' ? 'en-US' : 'pt-BR')
const cnt = (v: number, sing: string, plur: string) => `${n(v)} ${t(v === 1 ? sing : plur)}`
</script>

<style scoped>
.links-page { display: grid; grid-template-columns: minmax(0, 1fr); gap: clamp(1.8rem, 4vw, 2.6rem) }
.lk-h { margin: 0 0 .9rem; font-size: .78rem; letter-spacing: .16em; text-transform: uppercase; color: #FDAA59 }

.lk-home { display: grid; gap: .55rem; padding: clamp(1.3rem, 4vw, 2.1rem); border: 1px solid rgba(253, 170, 89, .55); border-radius: 1.2rem; background: linear-gradient(155deg, #0d0d10, #000 70%); color: inherit; text-decoration: none; box-shadow: 0 24px 70px rgba(0, 0, 0, .6); transition: border-color .25s, transform .25s }
.lk-home:hover { border-color: #FDAA59; transform: translateY(-2px) }
.lk-home-kicker { font-size: .7rem; letter-spacing: .18em; color: #FDAA59 }
.lk-home-title { font-size: clamp(1.5rem, 4.6vw, 2.3rem); line-height: 1.12; color: #fff8ee }
.lk-home-desc { color: rgba(242, 238, 231, .8); max-width: 44rem }
.lk-home-go { margin-top: .4rem; font-size: .74rem; letter-spacing: .12em; color: #ffd9a8; text-transform: uppercase }

.lk-feat-grid { display: grid; gap: .7rem; grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr)); margin: 0; padding: 0; list-style: none }
.lk-feat { position: relative; display: grid; gap: .3rem; align-content: start; height: 100%; padding: 1rem 2.4rem 1rem 1.05rem; border: 1px solid rgba(242, 238, 231, .13); border-radius: .9rem; background: #0a0a0d; color: inherit; text-decoration: none; transition: border-color .25s, transform .25s, background .25s }
.lk-feat:hover { border-color: rgba(253, 170, 89, .6); background: #101014; transform: translateY(-2px) }
.lk-feat-title { font-size: 1.12rem; color: #fff8ee }
.lk-feat-desc { font-size: .88rem; line-height: 1.4; color: rgba(242, 238, 231, .72) }
.lk-feat-arrow { position: absolute; top: .85rem; right: .95rem; color: #FDAA59; transition: transform .25s }
.lk-feat:hover .lk-feat-arrow { transform: translateX(3px) }

.lk-cities-lede { margin: -.3rem 0 1rem; color: rgba(242, 238, 231, .75) }
.lk-filter { display: flex; gap: .8rem; flex-wrap: wrap; align-items: center; margin-bottom: 1.1rem }
.lk-search { flex: 1 1 14rem; min-width: 0; display: flex; align-items: center; gap: .55rem; border: 1px solid rgba(253, 170, 89, .4); border-radius: 999px; padding: .6rem 1rem; background: rgba(6, 8, 18, .6); color: #ffd9a8 }
.lk-search input { flex: 1; min-width: 0; background: none; border: 0; color: #fff8ee; font: inherit; outline: none }
.lk-chips { display: flex; gap: .45rem; flex-wrap: wrap }
.lk-chip { padding: .5rem .95rem; border-radius: 999px; border: 1px solid rgba(253, 170, 89, .4); background: transparent; color: #eee8df; font-size: .72rem; letter-spacing: .1em; cursor: pointer; min-height: 36px }
.lk-chip.on { background: #FDAA59; border-color: #FDAA59; color: #200f00 }
.lk-city-grid { display: grid; gap: .65rem; grid-template-columns: repeat(auto-fill, minmax(min(11.5rem, 100%), 1fr)); margin: 0; padding: 0; list-style: none }
.lk-city { display: grid; gap: .5rem; height: 100%; padding: .95rem 1rem; border: 1px solid rgba(242, 238, 231, .13); border-radius: .85rem; background: #070709; color: inherit; text-decoration: none; transition: border-color .25s, transform .25s }
.lk-city:hover { border-color: rgba(253, 170, 89, .6); transform: translateY(-2px) }
.lk-city-head { display: flex; align-items: baseline; justify-content: space-between; gap: .5rem }
.lk-city-name { font-size: 1.06rem; line-height: 1.2; color: #fff8ee }
.lk-city-uf { font-size: .68rem; letter-spacing: .1em; color: #FDAA59 }
.lk-city-counts { display: flex; flex-wrap: wrap; gap: .3rem .7rem; font-size: .66rem; letter-spacing: .06em; color: rgba(242, 238, 231, .68); text-transform: uppercase }
.lk-empty { margin: 1rem 0 0; font-size: .78rem; letter-spacing: .08em; color: rgba(242, 238, 231, .65) }
</style>
