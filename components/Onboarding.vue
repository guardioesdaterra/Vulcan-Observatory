<template>
  <Teleport to="body">
    <div v-if="open" class="onb-bd" @click.self="skip" @keydown.esc="skip">
      <div ref="box" class="onb" role="dialog" aria-modal="true" :aria-label="L('Boas-vindas', 'Welcome')" tabindex="-1">
        <header class="onb-top mono">
          <span>{{ pad(step + 1) }} / {{ pad(TOTAL) }}</span>
          <i class="onb-bar"><b :style="{ transform: `scaleX(${(step + 1) / TOTAL})` }" /></i>
          <button type="button" class="onb-x" @click="skip">{{ L('Pular', 'Skip') }}</button>
        </header>

        <section v-if="step === 0" class="onb-s">
          <p class="mono onb-k">{{ L('Boas-vindas', 'Welcome') }}</p>
          <h2 class="display onb-h">{{ L('Observatório do Vulcão', 'Vulcao Observatory') }}</h2>
          <p class="onb-p">{{ L('Uma caldeira, treze cidades e a água que sai dela. Evidência pública para defender o território. Em poucos passos a gente mostra o que tem aqui e você escolhe o que quer ver primeiro.', 'One caldera, thirteen cities and the water that comes out of it. Public evidence to defend the territory. In a few steps we show what is here and you choose what to see first.') }}</p>
        </section>

        <section v-else-if="step === 1" class="onb-s">
          <p class="mono onb-k">{{ L('Sua identidade', 'Your identity') }}</p>
          <h2 class="display onb-h">{{ L('Entre e ganhe sua chave', 'Sign in and get your key') }}</h2>
          <p class="onb-p">{{ L('Com o login Google, seu nome e foto viram seu perfil no fediverso do planalto. A chave é gerada no seu aparelho e guardada num cofre cifrado — no servidor só mora o cofre fechado, que só a sua senha abre.', 'With Google sign-in, your name and picture become your profile in the plateau fediverse. The key is generated on your device and kept in an encrypted vault — the server only holds the sealed vault, which only your password opens.') }}</p>
          <GoogleSignIn @signed="onSigned" />
          <p v-if="signedName" class="onb-p">{{ L('Você entrou como', 'You signed in as') }} <b>{{ signedName }}</b>. {{ L('Na sua conta você cria a senha do cofre e publica o perfil.', 'In your account you create the vault password and publish your profile.') }} <NuxtLink to="/conta#fediverso" class="onb-link" @click="skip">{{ L('Criar minha identidade', 'Create my identity') }}</NuxtLink></p>
        </section>

        <section v-else-if="step === 2" class="onb-s">
          <p class="mono onb-k">{{ L('Por onde começar', 'Where to start') }}</p>
          <h2 class="display onb-h">{{ L('Explore o planalto', 'Explore the plateau') }}</h2>
          <ul class="onb-feat">
            <li><b>{{ L('Mapa', 'Map') }}</b><span>{{ L('Veja as 13 cidades da caldeira, as águas e os lugares da região.', 'See the 13 cities around the caldera, local waters and places.') }}</span></li>
            <li><b>{{ L('Explorar', 'Explore') }}</b><span>{{ L('Consulte painéis de água, mineração e cultura com fonte e data.', 'Browse water, mining and culture data with sources and dates.') }}</span></li>
            <li><b>{{ L('Jornal e vídeos', 'Journal and videos') }}</b><span>{{ L('Acompanhe notícias e falas das sessões da Câmara.', 'Follow local news and watch City Council sessions.') }}</span></li>
          </ul>
        </section>

        <section v-else-if="step === 3" class="onb-s">
          <p class="mono onb-k">{{ L('Seus interesses', 'Your interests') }}</p>
          <h2 class="display onb-h">{{ L('O que você mais quer acompanhar?', 'What do you most want to follow?') }}</h2>
          <p class="onb-p">{{ L('Se quiser, marque seus temas. Guardamos suas escolhas com um identificador anônimo do navegador.', 'Pick any topics you like. We save your choices with an anonymous browser ID.') }}</p>
          <details class="onb-prefs">
            <summary>{{ L('Escolher temas (opcional)', 'Choose topics (optional)') }}</summary>
            <div class="onb-chips" role="group" :aria-label="L('Interesses', 'Interests')">
              <button v-for="i in INTERESTS" :key="i.id" type="button" class="onb-chip" :aria-pressed="picked.includes(i.id)" @click="toggle(i.id)">{{ L(i.pt, i.en) }}</button>
            </div>
          </details>
        </section>

        <section v-else class="onb-s">
          <p class="mono onb-k">{{ L('Boletim por cidade', 'City bulletin') }}</p>
          <h2 class="display onb-h">{{ L('Receba o que acontece na sua cidade', 'Get what happens in your city') }}</h2>
          <p class="onb-p">{{ L('Escolha as cidades que quer acompanhar. O boletim reúne notícias, Câmara e pedidos da população, sempre com fonte e data.', 'Choose the cities you want to follow. The bulletin covers news, City Council and local requests, with sources and dates.') }}</p>
          <details class="onb-prefs">
            <summary>{{ L('Ajustar cidades e frequência (opcional)', 'Set cities and frequency (optional)') }}</summary>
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
          </details>
          <p class="onb-p onb-note">{{ L('O envio por e-mail só começa depois de você entrar e dar o consentimento na sua conta.', 'Email delivery only starts after you sign in and give consent in your account.') }} <NuxtLink to="/conta" class="onb-link" @click="skip">{{ L('Entrar ou criar conta', 'Sign in or sign up') }}</NuxtLink></p>
          <div class="onb-inst">
            <p class="mono onb-lbl">{{ L('App na tela inicial', 'App on your home screen') }}</p>
            <p class="onb-p">{{ L('O Observatório também funciona como app: instale para abrir direto da tela inicial, em tela cheia.', 'The Observatory also works as an app: install it to open straight from your home screen, full screen.') }}</p>
            <InstallApp />
          </div>
        </section>

        <footer class="onb-nav">
          <button v-if="step > 0" type="button" class="onb-b ghost" @click="step--">{{ L('Voltar', 'Back') }}</button>
          <span class="onb-sp" />
          <button v-if="step < TOTAL - 1" type="button" class="onb-b" @click="step++">{{ L('Continuar', 'Continue') }}</button>
          <button v-else type="button" class="onb-b" @click="finish">{{ L('Concluir', 'Finish') }}</button>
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
const { mode } = useDockMode()
const TOTAL = 5
const open = ref(false), step = ref(0), signedName = ref(''), picked = ref<string[]>([]), city = ref(''), visits = ref<string[]>([]), weekly = ref(true), monthly = ref(false)
const box = ref<HTMLElement | null>(null)
const INTERESTS = [
  { id: 'mapa', pt: 'Mapa', en: 'Map' }, { id: 'agua', pt: 'Água', en: 'Water' }, { id: 'barragens', pt: 'Barragens', en: 'Dams' },
  { id: 'terras-raras', pt: 'Terras raras', en: 'Rare earths' }, { id: 'cidades', pt: 'Minha cidade', en: 'My city' }, { id: 'cultura', pt: 'Cultura', en: 'Culture' },
  { id: 'ciencia', pt: 'Ciência', en: 'Science' }, { id: 'historia', pt: 'História', en: 'History' }, { id: 'noticias', pt: 'Notícias', en: 'News' },
  { id: 'biblioteca', pt: 'Biblioteca', en: 'Library' }, { id: 'diretorio', pt: 'Coletivos', en: 'Collectives' }, { id: 'canais', pt: 'Denúncia e acesso', en: 'Reports and access' },
  { id: 'boletim', pt: 'Boletim por e-mail', en: 'Email bulletin' }, { id: 'fauna', pt: 'Fauna e flora', en: 'Fauna and flora' },
]
const onSigned = (me: { name: string; email: string }) => { signedName.value = me.name || me.email }
const toggle = (id: string) => { picked.value = picked.value.includes(id) ? picked.value.filter((x) => x !== id) : [...picked.value, id] }
const anon = () => {
  try { let a = localStorage.getItem('vo-anon'); if (!a || !/^[0-9a-f-]{36}$/.test(a)) { a = crypto.randomUUID(); localStorage.setItem('vo-anon', a) }; return a } catch { return crypto.randomUUID() }
}
const send = async (completed: boolean) => {
  try { localStorage.setItem('vo-onboarded', completed ? 'done' : 'skipped'); localStorage.setItem('vo-interests', JSON.stringify(picked.value)) } catch {}
  try {
    await vulcanApi('/onboarding', { method: 'POST', body: { v: 1, anon_id: anon(), interests: picked.value, dock_mode: mode.value, city: city.value || undefined, locale: locale.value, completed, steps_seen: step.value + 1 } })
  } catch { /* the backend may be behind; the choices stay in this browser */ }
}
const close = () => { open.value = false; document.documentElement.classList.remove('cm-lock') }
const skip = () => { send(false); close() }
const finish = () => {
  if (city.value || visits.value.length) { const p = loadLocalPrefs(); savePrefs({ ...p, home: city.value || p.home, visits: visits.value, weekly: weekly.value, monthly: monthly.value }).catch(() => {}) }
  send(true); close()
}
const show = () => {
  step.value = 0; { const p = loadLocalPrefs(); city.value = p.home; visits.value = p.visits; weekly.value = p.weekly; monthly.value = p.monthly } try { picked.value = JSON.parse(localStorage.getItem('vo-interests') || '[]') } catch { picked.value = [] }
  open.value = true; nextTick(() => box.value?.focus())
}
watch(step, () => { if (box.value) box.value.scrollTop = 0 })
const onEvt = () => show()
onMounted(() => {
  addEventListener('vo:onboarding', onEvt)
  const forced = new URLSearchParams(location.search).get('onboarding') === '1'
  let seen = ''; try { seen = localStorage.getItem('vo-onboarded') || '' } catch {}
  let timer: ReturnType<typeof setTimeout> | undefined
  // P32: a boas-vindas esperava 1,4 s depois da revelação da tela de carregamento. Como a
  // splash sai de uma vez (a classe vo-boot-loading é removida no evento, sem transição),
  // esse tempo só empurrava o primeiro conteúdo grande para frente: medido no / com Slow 4G
  // e CPU 4x, a revelação acontecia em 6,7 s e o modal pintava em 8,1 s. 400 ms mantêm o
  // modal fora do instante da revelação sem segurar o visitante. A aparência não muda.
  const queue = () => { timer = setTimeout(() => { if (forced || route.path === '/') show() }, 400) }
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
.onb-feat { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:.8rem } .onb-feat li { display:flex; flex-direction:column; gap:.15rem; border-left:4px solid var(--acc,#ff4b1f); padding-left:.8rem } .onb-feat b { font-size:1rem } .onb-feat span { font-size:.92rem; line-height:1.4; opacity:.85 }
.onb-prefs summary { cursor:pointer; min-height:44px; padding:.45rem .2rem; font-size:.86rem; font-weight:700; border-top:1px solid var(--hair); border-bottom:1px solid var(--hair); overflow-wrap:anywhere }
.onb-prefs[open] .onb-chips { margin:.45rem 0 .85rem }
.onb-lbl { margin:.4rem 0 0; font-size:.7rem; letter-spacing:.14em; text-transform:uppercase; opacity:.75 }
.onb-link { text-decoration:underline; font-weight:700 }
.onb-chips { display:flex; flex-wrap:wrap; gap:8px }
.onb-chip { all:unset; box-sizing:border-box; cursor:pointer; min-height:44px; display:inline-flex; align-items:center; padding:0 1rem; border:1px solid rgba(255,255,255,.3); border-radius:99px; font:600 .85rem/1 var(--sans); transition:border-color .25s, background .25s } .onb-chip:hover { border-color:rgba(255,255,255,.6) }
.onb-chip[aria-pressed=true] { background:var(--acc,#ff4b1f); border-color:var(--acc,#ff4b1f); color:#fff }
.onb-chip:focus-visible, .onb-b:focus-visible, .onb-prefs summary:focus-visible, .onb-x:focus-visible { outline:3px solid var(--acc,#ff4b1f); outline-offset:2px }
.onb > * { flex:none; position:relative; z-index:1 }
.onb-nav { display:flex; align-items:center; gap:.6rem; position:sticky; bottom:-1px; z-index:2; margin-top:.4rem; padding:.7rem 0 .2rem; background:linear-gradient(180deg, rgba(11,9,9,0), rgba(11,9,9,.98) 45%); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px) } .onb-sp { flex:1 }
.onb-b { all:unset; box-sizing:border-box; cursor:pointer; min-height:48px; display:inline-flex; align-items:center; padding:0 1.5rem; background:var(--acc,#ff4b1f); color:#1a0a04; font:700 .85rem/1 var(--sans); letter-spacing:.1em; text-transform:uppercase }
.onb-b.ghost { background:none; color:inherit; border:1px solid rgba(255,255,255,.35); border-radius:99px } .onb-b { border-radius:99px } .onb-b[disabled] { opacity:.45; cursor:not-allowed }
@media (max-width:640px) { .onb-s { min-height:0 } }
@media (prefers-reduced-motion:reduce) { .onb-bar b { transition:none } }
</style>
