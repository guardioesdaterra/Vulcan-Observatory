<template>
  <header class="hdr" :class="{ open, solid }">
    <NuxtLink to="/" class="logo" data-cursor="início"><svg class="logo-v" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.5 21h19" /><path d="M4.6 21 9.4 9.2h5.2L19.4 21" /><path d="M9.4 9.2c1.1 1 4.1 1 5.2 0" /><path class="lava" d="M12 11.6v3.1m-1.9 1.2 1.9 1.6 1.9-1.6" /><path d="M11 6.6c-1.3-.9-1.2-2.4.1-3 .2 1.2 1.5 1.1 1.9 2.3.3 1-.4 1.5-.9 1.8" /></svg><span>{{ t('Observatório do Vulcão') }}</span></NuxtLink>
    <button type="button" class="burger" :aria-expanded="open" aria-controls="site-nav" @click="open = !open">{{ open ? t('Fechar') : t('Menu') }}</button>
    <nav id="site-nav" class="nav mono" @click="onNav">
      <NuxtLink to="/">{{ t('Início') }}</NuxtLink><NuxtLink to="/mapa">{{ t('Mapa') }}</NuxtLink><NuxtLink to="/explorar">{{ t('Explorar') }}</NuxtLink><NuxtLink to="/fontes">{{ t('Fontes') }}</NuxtLink><NuxtLink to="/sobre">{{ t('Sobre') }}</NuxtLink>
      <a :href="legacy" class="orig" data-cursor="html">More Info</a>
      <div class="tsw" role="group" aria-label="Idioma / Language">
        <button :class="{ on: locale === 'pt' }" :aria-pressed="locale === 'pt'" @click="setLocale('pt')">PT</button>
        <button :class="{ on: locale === 'en' }" :aria-pressed="locale === 'en'" @click="setLocale('en')">EN</button>
      </div>
      <div class="tsw" role="group" :aria-label="t('Tema')">
        <button v-for="o in opts" :key="o.v" :class="{ on: choice === o.v }" :aria-pressed="choice === o.v" @click="choice = o.v">{{ t(o.l) }}</button>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
import type { ThemeChoice } from '~/composables/useTheme'
const open = ref(false), solid = ref(false)
onMounted(() => {
  // Over the orange footer the difference blend turns the header and cursor cyan. There they switch to plain dark ink.
  const root = document.documentElement
  const f = () => {
    solid.value = scrollY > 60
    const ft = document.querySelector('footer.foot')
    const hh = (document.querySelector('.hdr') as HTMLElement | null)?.offsetHeight ?? 74
    root.classList.toggle('over-foot', !!ft && ft.getBoundingClientRect().top < hh && ft.getBoundingClientRect().bottom > hh)
  }
  const mv = (e: PointerEvent) => root.classList.toggle('cur-foot', !!(e.target as Element | null)?.closest?.('footer.foot'))
  f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); addEventListener('pointermove', mv, { passive: true })
  onBeforeUnmount(() => { removeEventListener('scroll', f); removeEventListener('resize', f); removeEventListener('pointermove', mv); root.classList.remove('over-foot', 'cur-foot') })
})
const onNav = (e: Event) => { if ((e.target as HTMLElement).closest('a')) open.value = false }
watch(() => useRoute().fullPath, () => (open.value = false))
const { choice } = useTheme()
const { t, locale, setLocale } = useLocale()
const legacy = useRuntimeConfig().app.baseURL + 'legacy/'
const opts: { v: ThemeChoice; l: string }[] = [{ v: 'light', l: 'Claro' }, { v: 'dark', l: 'Escuro' }]
</script>

<style scoped>
.orig { border:1px solid currentColor; border-radius:999px; padding:.3rem .8rem; text-decoration:none }
.orig:hover { background:#fff; color:#000 }
.orig::after { display:none }
</style>
