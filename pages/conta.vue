<template>
  <main class="ct">
    <PageHead kicker="FOCOUS FEDIVERSO" :title="L('Sua conta, sua chave, sua rede', 'Your account, your key, your network')" :lede="L('Entre com o Google, crie sua identidade do fediverso aqui dentro e monte seu boletim por cidade. Nome e foto do Google viram seu perfil; a chave nasce neste aparelho e o servidor só guarda o cofre cifrado.', 'Sign in with Google, create your fediverse identity right here and set up your city bulletin. Your Google name and picture become your profile; the key is born on this device and the server only keeps the encrypted vault.')" />
    <div class="ct-b">
      <section class="ct-s" aria-labelledby="ct-a">
        <p class="mono ct-n"><b>01</b><i /><span>{{ L('Conta', 'Account') }}</span></p>
        <h2 id="ct-a" class="display">{{ me ? L('Você está dentro', 'You are signed in') : L('Entrar com o Google', 'Sign in with Google') }}</h2>
        <p v-if="me" class="ct-p">{{ me.name || me.email }} <span class="mono mut">{{ me.email }}</span></p>
        <template v-else>
          <p class="ct-p">{{ L('Entrar cria sua conta do Observatório e prepara sua identidade FOCOUS com nome e foto do Google. Você escolhe a senha do cofre; sem ela, ninguém abre sua chave — nem a gente.', 'Signing in creates your Observatory account and prepares your FOCOUS identity with your Google name and picture. You choose the vault password; without it, nobody opens your key — not even us.') }}</p>
          <GoogleSignIn @signed="onSigned" />
        </template>
      </section>
      <section class="ct-s" aria-labelledby="ct-p">
        <p class="mono ct-n"><b>02</b><i /><span>{{ L('Cidades', 'Cities') }}</span></p>
        <h2 id="ct-p" class="display">{{ L('Onde você mora e onde você anda', 'Where you live and where you go') }}</h2>
        <form class="ct-f" @submit.prevent="save">
          <label class="ct-l" for="ct-home">{{ L('Cidade onde mora', 'City you live in') }}</label>
          <select id="ct-home" v-model="p.home" class="ct-sel"><option value="">{{ L('Escolha uma cidade', 'Choose a city') }}</option><option v-for="c in MUN_SLUGS" :key="c.slug" :value="c.slug">{{ cityLabel(c.name) }}</option></select>
          <fieldset class="ct-fs"><legend class="ct-l">{{ L('Cidades que frequenta', 'Cities you visit') }}</legend>
            <label v-for="c in MUN_SLUGS" :key="c.slug" class="ct-ck" :class="{ on: p.visits.includes(c.slug) }"><input v-model="p.visits" type="checkbox" :value="c.slug" />{{ cityLabel(c.name) }}</label>
          </fieldset>
          <fieldset class="ct-fs"><legend class="ct-l">{{ L('Quando receber', 'When to receive it') }}</legend>
            <label class="ct-ck" :class="{ on: p.weekly }"><input v-model="p.weekly" type="checkbox" />{{ L('Semanal, todo domingo', 'Weekly, every Sunday') }}</label>
            <label class="ct-ck" :class="{ on: p.monthly }"><input v-model="p.monthly" type="checkbox" />{{ L('Mensal, todo dia 1º', 'Monthly, on the 1st') }}</label>
          </fieldset>
          <label v-if="p.weekly || p.monthly" class="ct-cons"><input v-model="p.email_consent" type="checkbox" /><span>{{ L('Quero receber o boletim por e-mail (semanal aos domingos, mensal no dia 1) no e-mail da minha conta Google. Uso o e-mail só para isso. Posso cancelar a qualquer momento em Conta ou pelo link no fim de cada e-mail.', 'I want to receive the bulletin by e-mail (weekly on Sundays, monthly on the 1st) at my Google account e-mail. It is used only for this. I can cancel anytime in Account or with the link at the end of each e-mail.') }}</span></label>
          <div class="ct-act"><button type="submit" class="btn" :disabled="!p.home">{{ L('Salvar', 'Save') }}</button><NuxtLink :to="{ path: '/boletim' }" class="btn line">{{ L('Ver o meu boletim', 'See my bulletin') }}</NuxtLink></div>
          <p v-if="msg" class="mono ct-m" role="status">{{ msg }}</p>
        </form>
      </section>
    </div>
    <FocousPanel :me="me" />
  </main>
</template>
<script setup lang="ts">
import { MUN_SLUGS } from '~/content/municipios'
import { cityLabel } from '~/composables/useCityLabel'
import { fetchVulcanMe, type VulcanMe } from '~/composables/useVulcanAuth'
import { loadPrefs, savePrefs, type BoletimPrefs } from '~/composables/useBoletimPrefs'
const { locale } = useLocale()
const L = (pt: string, en: string) => (locale.value === 'en' ? en : pt)
useHead(() => ({ title: L('Conta e FOCOUS · Vulcan Observatory', 'Account and FOCOUS · Vulcan Observatory') }))
const me = ref<VulcanMe | null>(null)
const p = reactive<BoletimPrefs>({ home: '', visits: [], weekly: true, monthly: false, email_consent: false })
const msg = ref('')
async function init() {
  const r = await fetchVulcanMe(true); me.value = r.kind === 'me' ? r.me : null
  const x = await loadPrefs(); Object.assign(p, x.prefs)
}
onMounted(init)
function onSigned(m: VulcanMe) { me.value = m; init() }
async function save() {
  const r = await savePrefs({ ...p, visits: [...p.visits] })
  msg.value = r.synced ? L('Salvo na sua conta.', 'Saved to your account.') : me.value ? L('Salvo neste navegador.', 'Saved in this browser.') : L('Salvo neste navegador. Entre para guardar na conta.', 'Saved in this browser. Sign in to keep it on your account.')
}
</script>
<style scoped>
.ct-b { display:grid; gap:2.5rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr)); margin:1rem 0 3rem; align-items:start }
.ct-s { min-width:0 } .ct-s h2 { font-size:clamp(1.8rem,3.6vw,2.8rem); line-height:1.05; margin:.4rem 0 1rem }
.ct-n { display:flex; align-items:center; gap:.8rem; font-size:.8rem; letter-spacing:.14em; text-transform:uppercase; margin:0 } .ct-n b { color:var(--acc-t); font-weight:500 } .ct-n i { width:2.5rem; height:1px; background:currentColor; opacity:.5 }
.ct-p { max-width:46ch; line-height:1.5; margin:0 0 1rem }
.ct-f { display:grid; gap:1rem } .ct-l { font:600 .78rem var(--mono, monospace); letter-spacing:.1em; text-transform:uppercase; margin:0 0 .4rem; padding:0 }
.ct-sel { min-height:48px; padding:0 1rem; border-radius:12px; border:1.5px solid var(--ink); background:var(--bg); color:inherit; font:inherit; max-width:100% }
.ct-fs { border:0; padding:0; margin:0; display:flex; flex-wrap:wrap; gap:.5rem } .ct-fs .ct-l { width:100% }
.ct-ck { display:inline-flex; align-items:center; gap:.5rem; min-height:44px; padding:0 1rem; border:1.5px solid var(--ink); border-radius:99px; cursor:pointer; font-size:.95rem } .ct-ck.on { background:var(--acc); border-color:var(--acc); color:#fff }
.ct-ck input { accent-color:#fff; width:1rem; height:1rem } .ct-ck:focus-within { outline:2px solid var(--acc); outline-offset:2px }
.ct-act { display:flex; flex-wrap:wrap; gap:.6rem } .ct-m { margin:0; font-size:.8rem }
.ct-cons { display:flex; gap:.7rem; align-items:flex-start; max-width:52ch; line-height:1.45; font-size:.92rem; cursor:pointer } .ct-cons input { width:1.2rem; height:1.2rem; margin-top:.15rem; flex:none; accent-color:var(--acc) }
</style>
