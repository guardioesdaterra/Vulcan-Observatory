<template>
  <Teleport to="body">
    <div v-if="open" class="onb-bd" @keydown.esc="skip">
      <div ref="box" class="onb" role="dialog" aria-modal="true" :aria-label="L('Boas-vindas', 'Welcome')" tabindex="-1">
        <header class="onb-top mono">
          <span>{{ pad(step + 1) }} / {{ pad(TOTAL) }}</span>
          <i class="onb-bar"><b :style="{ transform: `scaleX(${(step + 1) / TOTAL})` }" /></i>
          <button type="button" class="onb-x" @click="skip">{{ L('Pular', 'Skip') }}</button>
        </header>

        <section v-if="step === 0" class="onb-s">
          <p class="mono onb-k">{{ L('Boas-vindas', 'Welcome') }}</p>
          <h2 class="display onb-h">{{ L('Observatório do Vulcão', 'Volcano Observatory') }}</h2>
          <p class="onb-p">{{ L('Uma caldeira, treze cidades e a água que sai dela. Evidência pública para defender o território. Em poucos passos a gente mostra o que tem aqui e você escolhe o que quer ver primeiro.', 'One caldera, thirteen cities and the water that comes out of it. Public evidence to defend the territory. In a few steps we show what is here and you choose what to see first.') }}</p>
        </section>

        <section v-else-if="step === 1" class="onb-s">
          <p class="mono onb-k">{{ L('Os dados', 'The data') }}</p>
          <h2 class="display onb-h">{{ L('O território em quatro números', 'The territory in four numbers') }}</h2>
          <ul class="onb-nums">
            <li v-for="n in NUMS" :key="n.v"><b class="display">{{ n.v }}</b><span>{{ L(n.pt, n.en) }}</span></li>
          </ul>
          <p class="onb-p onb-note">{{ L('Cada número do site traz a fonte e a data da publicação de onde veio. A lista completa está em Fontes.', 'Every number on the site carries the source and date of the publication it came from. The full list is under Sources.') }}</p>
        </section>

        <section v-else-if="step >= 2 && step <= 4" class="onb-s">
          <p class="mono onb-k">{{ L('O que tem no site', 'What is on the site') }} {{ step - 1 }}/3</p>
          <h2 class="display onb-h">{{ L(PAGES[step - 2].pt, PAGES[step - 2].en) }}</h2>
          <ul class="onb-feat">
            <li v-for="f in PAGES[step - 2].items" :key="f.pt"><b>{{ L(f.pt, f.en) }}</b><span>{{ L(f.dpt, f.den) }}</span></li>
          </ul>
        </section>

        <section v-else-if="step === 5" class="onb-s">
          <p class="mono onb-k">{{ L('Seus interesses', 'Your interests') }}</p>
          <h2 class="display onb-h">{{ L('O que você mais quer acompanhar?', 'What do you most want to follow?') }}</h2>
          <p class="onb-p">{{ L('Marque quantos quiser. Guardamos só as escolhas e o identificador anônimo deste navegador, para saber quais partes do site importam mais.', 'Pick as many as you like. We store only your choices and this browser\'s anonymous identifier, to learn which parts of the site matter most.') }}</p>
          <div class="onb-chips" role="group" :aria-label="L('Interesses', 'Interests')">
            <button v-for="i in INTERESTS" :key="i.id" type="button" class="onb-chip" :aria-pressed="picked.includes(i.id)" @click="toggle(i.id)">{{ L(i.pt, i.en) }}</button>
          </div>
        </section>

        <section v-else-if="step === 6" class="onb-s">
          <p class="mono onb-k">{{ L('Boletim por cidade', 'City bulletin') }}</p>
          <h2 class="display onb-h">{{ L('Receba o que acontece na sua cidade', 'Get what happens in your city') }}</h2>
          <p class="onb-p">{{ L('Entre, diga onde você mora e quais cidades frequenta. Toda semana ou todo mês, um boletim com notícias, Câmara e pedidos da população, cada item com fonte e data.', 'Sign in, tell us where you live and which cities you visit. Every week or every month, a bulletin with news, City Council and residents\' requests, each item with source and date.') }}</p>
          <p class="mono onb-lbl">{{ L('Onde você mora', 'Where you live') }}</p>
          <div class="onb-chips" role="group" :aria-label="L('Cidade onde mora', 'City where you live')">
            <button v-for="c in CITIES" :key="c.slug" type="button" class="onb-chip" :aria-pressed="city === c.name" @click="city = city === c.name ? '' : c.name">{{ c.name }}</button>
          </div>
          <p class="mono onb-lbl">{{ L('Cidades que você frequenta', 'Cities you visit') }}</p>
          <div class="onb-chips" role="group" :aria-label="L('Cidades que frequenta', 'Cities you visit')">
            <button v-for="c in CITIES" :key="c.slug" type="button" class="onb-chip" :aria-pressed="visits.includes(c.name)" @click="visits = visits.includes(c.name) ? visits.filter((x) => x !== c.name) : [...visits, c.name]">{{ c.name }}</button>
          </div>
          <p class="mono onb-lbl">{{ L('Frequência', 'Frequency') }}</p>
          <div class="onb-chips" role="group" :aria-label="L('Frequência', 'Frequency')">
            <button type="button" class="onb-chip" :aria-pressed="weekly" @click="weekly = !weekly">{{ L('Semanal', 'Weekly') }}</button>
            <button type="button" class="onb-chip" :aria-pressed="monthly" @click="monthly = !monthly">{{ L('Mensal', 'Monthly') }}</button>
          </div>
          <p class="onb-p onb-note">{{ L('O envio por e-mail só começa depois de você entrar e dar o consentimento na sua conta.', 'Email delivery only starts after you sign in and give consent in your account.') }} <NuxtLink to="/conta" class="onb-link" @click="skip">{{ L('Entrar ou criar conta', 'Sign in or sign up') }}</NuxtLink></p>
        </section>

        <section v-else class="onb-s">
          <p class="mono onb-k">{{ L('Como navegar', 'How to navigate') }}</p>
          <h2 class="display onb-h">{{ L('Dock ou Vulcão?', 'Dock or Volcano?') }}</h2>
          <div class="onb-modes" role="radiogroup" :aria-label="L('Estilo de navegação', 'Navigation style')">
            <button type="button" role="radio" class="onb-mode" :aria-checked="dock === 'dock'" @click="dock = 'dock'">
              <svg viewBox="0 0 120 70" aria-hidden="true"><rect x="2" y="2" width="116" height="66" fill="none" stroke="currentColor" stroke-width="2"/><rect x="18" y="52" width="84" height="12" rx="6" fill="currentColor"/></svg>
              <b>Dock</b>
              <span>{{ L('Barra na base da tela, com Início, Mapa, Explorar, Fontes e Sobre. Some ao rolar para baixo e volta ao rolar para cima, no celular e no computador. Passe o mouse ou segure um ícone para ver as seções.', 'A bar at the bottom of the screen with Home, Map, Explore, Sources and About. It hides when you scroll down and returns when you scroll up, on phone and desktop. Hover with the mouse or hold an icon to see its sections.') }}</span>
            </button>
            <button type="button" role="radio" class="onb-mode" :aria-checked="dock === 'vulcao'" @click="dock = 'vulcao'">
              <svg viewBox="0 0 120 70" aria-hidden="true"><rect x="2" y="2" width="116" height="66" fill="none" stroke="currentColor" stroke-width="2"/><path d="M38 62 60 22 82 62Z" fill="currentColor"/><path d="M55 30 60 20 65 30Z" fill="#ff4b1f"/></svg>
              <b>{{ L('Vulcão', 'Volcano') }}</b>
              <span>{{ L('Um vulcão 8-bit na base da tela. Segure e arraste para escolher a trilha — Explorar, Cidades e ação ou Notícias e sobre — e solte para abrir. Funciona com toque, mouse e teclado.', 'An 8-bit volcano at the bottom of the screen. Hold and drag to pick a trail — Explore, Cities and action or News and about — and release to open. Works with touch, mouse and keyboard.') }}</span>
            </button>
          </div>
          <p class="onb-p onb-note">{{ L('Dá para mudar depois em Ver a apresentação, no rodapé.', 'You can change it later under Watch the introduction, in the footer.') }}</p>
        </section>

        <footer class="onb-nav">
          <button v-if="step > 0" type="button" class="onb-b ghost" @click="step--">{{ L('Voltar', 'Back') }}</button>
          <span class="onb-sp" />
          <button v-if="step < TOTAL - 1" type="button" class="onb-b" @click="step++">{{ L('Continuar', 'Continue') }}</button>
          <button v-else type="button" class="onb-b" :disabled="!dock" @click="finish">{{ L('Concluir', 'Finish') }}</button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { RING_CITIES as CITIES } from '~/content/city-ring'
import { vulcanApi } from '~/composables/useVulcanAuth'
import { loadLocalPrefs, savePrefs } from '~/composables/useBoletimPrefs'
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
const pad = (n: number) => String(n).padStart(2, '0')
const route = useRoute()
const { mode, load: loadMode, set: setMode } = useDockMode()
const TOTAL = 8
const open = ref(false), step = ref(0), picked = ref<string[]>([]), city = ref(''), visits = ref<string[]>([]), weekly = ref(true), monthly = ref(false), dock = ref<'' | 'dock' | 'vulcao'>('')
const box = ref<HTMLElement | null>(null)
const NUMS = [
  { v: '13', pt: 'cidades em volta da caldeira', en: 'cities around the caldera' },
  { v: '33 km', pt: 'de diâmetro da caldeira', en: 'caldera diameter' },
  { v: '1.300 m', pt: 'de altitude média do planalto', en: 'average plateau altitude' },
  { v: '800 km²', pt: 'de área do Maciço Alcalino', en: 'area of the Alkaline Massif' },
]
const PAGES = [
  { pt: 'Ver e entender o território', en: 'See and understand the territory', items: [
    { pt: 'Mapa', en: 'Map', dpt: 'O território em camadas: cidades, águas, áreas protegidas e lugares cadastrados.', den: 'The territory in layers: cities, waters, protected areas and registered places.' },
    { pt: 'Explorar', en: 'Explore', dpt: 'Painéis de dados por tema, cada um com a fonte citada.', den: 'Data panels by theme, each with its cited source.' },
    { pt: 'Camadas do vulcão', en: 'Volcano layers', dpt: 'A geologia da caldeira, da rocha às águas.', den: 'The caldera geology, from rock to water.' },
  ] },
  { pt: 'Água, minério e cidades', en: 'Water, mining and cities', items: [
    { pt: 'Barragens', en: 'Dams', dpt: 'Situação das barragens em Caldas, a partir do boletim da ANM.', den: 'Status of the dams in Caldas, from the ANM bulletin.' },
    { pt: 'Terras raras', en: 'Rare earths', dpt: 'O que se sabe publicamente sobre a mineração de terras raras na região.', den: 'What is publicly known about rare earth mining in the region.' },
    { pt: 'Treze cidades e boletim', en: 'Thirteen cities and bulletin', dpt: 'Uma página por município e um boletim com notícias e pedidos da sua cidade.', den: 'A page for each municipality and a bulletin with news and requests from your city.' },
  ] },
  { pt: 'Gente, ciência e memória', en: 'People, science and memory', items: [
    { pt: 'Cultura, coletivos e movimentos', en: 'Culture, collectives and movements', dpt: 'Pontos de cultura e organizações da região, com crédito às fontes.', den: 'Culture points and organizations in the region, with source credit.' },
    { pt: 'Ciência, história e biblioteca', en: 'Science, history and library', dpt: 'Artigos, linha do tempo e documentos reunidos em um lugar.', den: 'Articles, timeline and documents gathered in one place.' },
    { pt: 'Notícias e canais', en: 'News and channels', dpt: 'Manchetes da região e canais oficiais de denúncia e acesso.', den: 'Regional headlines and official channels for reports and access.' },
  ] },
]
const INTERESTS = [
  { id: 'mapa', pt: 'Mapa', en: 'Map' }, { id: 'agua', pt: 'Água', en: 'Water' }, { id: 'barragens', pt: 'Barragens', en: 'Dams' },
  { id: 'terras-raras', pt: 'Terras raras', en: 'Rare earths' }, { id: 'cidades', pt: 'Minha cidade', en: 'My city' }, { id: 'cultura', pt: 'Cultura', en: 'Culture' },
  { id: 'ciencia', pt: 'Ciência', en: 'Science' }, { id: 'historia', pt: 'História', en: 'History' }, { id: 'noticias', pt: 'Notícias', en: 'News' },
  { id: 'biblioteca', pt: 'Biblioteca', en: 'Library' }, { id: 'diretorio', pt: 'Coletivos', en: 'Collectives' }, { id: 'canais', pt: 'Denúncia e acesso', en: 'Reports and access' },
  { id: 'boletim', pt: 'Boletim por e-mail', en: 'Email bulletin' }, { id: 'fauna', pt: 'Fauna e flora', en: 'Fauna and flora' },
]
const toggle = (id: string) => { picked.value = picked.value.includes(id) ? picked.value.filter((x) => x !== id) : [...picked.value, id] }
const anon = () => {
  try { let a = localStorage.getItem('vo-anon'); if (!a || !/^[0-9a-f-]{36}$/.test(a)) { a = crypto.randomUUID(); localStorage.setItem('vo-anon', a) }; return a } catch { return crypto.randomUUID() }
}
const send = async (completed: boolean) => {
  try { localStorage.setItem('vo-onboarded', completed ? 'done' : 'skipped'); localStorage.setItem('vo-interests', JSON.stringify(picked.value)) } catch {}
  try {
    await vulcanApi('/onboarding', { method: 'POST', body: { v: 1, anon_id: anon(), interests: picked.value, dock_mode: dock.value || undefined, city: city.value || undefined, locale: locale.value, completed, steps_seen: step.value + 1 } })
  } catch { /* the backend may be behind; the choices stay in this browser */ }
}
const close = () => { open.value = false; document.documentElement.classList.remove('cm-lock') }
const skip = () => { send(false); close() }
const finish = async () => {
  setMode(dock.value)
  if (city.value || visits.value.length) { const p = loadLocalPrefs(); savePrefs({ ...p, home: city.value || p.home, visits: visits.value, weekly: weekly.value, monthly: monthly.value }).catch(() => {}) }
  await send(true); close()
}
const show = () => {
  step.value = 0; dock.value = mode.value; { const p = loadLocalPrefs(); city.value = p.home; visits.value = p.visits; weekly.value = p.weekly; monthly.value = p.monthly } try { picked.value = JSON.parse(localStorage.getItem('vo-interests') || '[]') } catch { picked.value = [] }
  open.value = true; nextTick(() => box.value?.focus())
}
const onEvt = () => show()
onMounted(() => {
  loadMode()
  addEventListener('vo:onboarding', onEvt)
  const forced = new URLSearchParams(location.search).get('onboarding') === '1'
  let seen = ''; try { seen = localStorage.getItem('vo-onboarded') || '' } catch {}
  let timer: ReturnType<typeof setTimeout> | undefined
  const queue = () => { timer = setTimeout(() => { if (forced || route.path === '/') show() }, 1400) }
  if (forced || (!seen && route.path === '/')) {
    if (document.documentElement.classList.contains('vo-boot-loading')) addEventListener('vo:boot-revealed', queue, { once: true })
    else queue()
  }
  onBeforeUnmount(() => {
    clearTimeout(timer)
    removeEventListener('vo:boot-revealed', queue)
    removeEventListener('vo:onboarding', onEvt)
  })
})
</script>

<style>
.onb-bd { position:fixed; inset:0; z-index:300; display:grid; place-items:center; padding:16px; background:rgba(5,4,4,.58); -webkit-backdrop-filter:blur(14px) saturate(1.25); backdrop-filter:blur(14px) saturate(1.25) }
.onb { position:relative; width:min(760px,100%); max-height:calc(100dvh - 32px); overflow:auto; display:flex; flex-direction:column; gap:1.2rem; padding:clamp(18px,3.4vw,40px); background:linear-gradient(180deg, rgba(22,17,16,.68), rgba(11,9,9,.8)); -webkit-backdrop-filter:blur(22px) saturate(1.4); backdrop-filter:blur(22px) saturate(1.4); color:#f3ece4; border:1px solid rgba(255,255,255,.14); border-radius:26px; box-shadow:0 30px 90px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.09); outline:none }
.onb::before { content:''; position:absolute; inset:0; z-index:0; border-radius:inherit; pointer-events:none; opacity:.16; mix-blend-mode:overlay; background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>") }
.onb-top { display:flex; align-items:center; gap:.9rem; font-size:.72rem; letter-spacing:.12em }
.onb-bar { flex:1; height:4px; background:color-mix(in srgb, currentColor 18%, transparent); display:block } .onb-bar b { display:block; height:100%; background:var(--acc,#ff4b1f); transform-origin:0 50%; transition:transform .3s }
.onb-x { all:unset; cursor:pointer; text-transform:uppercase; letter-spacing:.12em; min-height:44px; display:inline-flex; align-items:center; padding:0 .4rem; text-decoration:underline }
.onb-s { display:flex; flex-direction:column; gap:.9rem; min-height:300px }
.onb-k { margin:0; font-size:.72rem; letter-spacing:.14em; text-transform:uppercase; color:#ff7a4d }
.onb-h { margin:0; font-size:clamp(2rem,6.4vw,3.8rem); line-height:.98; letter-spacing:-.02em }
.onb-p { margin:0; font-size:1.02rem; line-height:1.5; max-width:56ch } .onb-note { font-size:.9rem; opacity:.8 }
.onb-nums { list-style:none; margin:.4rem 0; padding:0; display:grid; grid-template-columns:repeat(2,1fr); gap:12px }
.onb-nums li { border-top:3px solid currentColor; padding-top:.5rem; display:flex; flex-direction:column; gap:.2rem } .onb-nums b { font-size:clamp(2rem,6vw,3.4rem); line-height:1; color:var(--acc,#ff4b1f); font-weight:400 } .onb-nums span { font-size:.88rem }
.onb-feat { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:.8rem } .onb-feat li { display:flex; flex-direction:column; gap:.15rem; border-left:4px solid var(--acc,#ff4b1f); padding-left:.8rem } .onb-feat b { font-size:1rem } .onb-feat span { font-size:.92rem; line-height:1.4; opacity:.85 }
.onb-lbl { margin:.4rem 0 0; font-size:.7rem; letter-spacing:.14em; text-transform:uppercase; opacity:.75 }
.onb-link { text-decoration:underline; font-weight:700 }
.onb-chips { display:flex; flex-wrap:wrap; gap:8px }
.onb-chip { all:unset; box-sizing:border-box; cursor:pointer; min-height:44px; display:inline-flex; align-items:center; padding:0 1rem; border:1px solid rgba(255,255,255,.3); border-radius:99px; font:600 .85rem/1 var(--sans); transition:border-color .25s, background .25s } .onb-chip:hover { border-color:rgba(255,255,255,.6) }
.onb-chip[aria-pressed=true] { background:var(--acc,#ff4b1f); border-color:var(--acc,#ff4b1f); color:#fff }
.onb-chip:focus-visible, .onb-b:focus-visible, .onb-mode:focus-visible, .onb-x:focus-visible { outline:3px solid var(--acc,#ff4b1f); outline-offset:2px }
.onb-modes { display:grid; grid-template-columns:1fr 1fr; gap:14px }
.onb-mode { all:unset; box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; gap:.5rem; padding:14px; border:1px solid rgba(255,255,255,.22); border-radius:18px; background:rgba(255,255,255,.04); transition:border-color .25s, box-shadow .25s }
.onb-mode svg { width:100%; height:auto; max-height:90px } .onb-mode b { font-size:1.15rem } .onb-mode span { font-size:.86rem; line-height:1.4; opacity:.85 }
.onb-mode[aria-checked=true] { border-color:var(--acc,#ff4b1f); box-shadow:0 0 0 1px var(--acc,#ff4b1f), 0 14px 34px rgba(255,75,31,.22); color:#ffb199 }
.onb > * { flex:none; position:relative; z-index:1 }
.onb-nav { display:flex; align-items:center; gap:.6rem; position:sticky; bottom:-1px; z-index:2; margin-top:.4rem; padding:.7rem 0 .2rem; background:linear-gradient(180deg, rgba(11,9,9,0), rgba(11,9,9,.98) 45%); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px) } .onb-sp { flex:1 }
.onb-b { all:unset; box-sizing:border-box; cursor:pointer; min-height:48px; display:inline-flex; align-items:center; padding:0 1.5rem; background:var(--acc,#ff4b1f); color:#fff; font:700 .85rem/1 var(--sans); letter-spacing:.1em; text-transform:uppercase }
.onb-b.ghost { background:none; color:inherit; border:1px solid rgba(255,255,255,.35); border-radius:99px } .onb-b { border-radius:99px } .onb-b[disabled] { opacity:.45; cursor:not-allowed }
@media (max-width:640px) { .onb-modes, .onb-nums { grid-template-columns:1fr } .onb-s { min-height:0 } }
@media (prefers-reduced-motion:reduce) { .onb-bar b { transition:none } }
</style>
