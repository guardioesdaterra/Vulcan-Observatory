<template>
  <figure class="dc">
    <div class="dc-box">
      <iframe v-if="on" :key="run" class="dc-fr" :src="src" :title="t('Trecho do documentário PRATA ATIVA, 14:00 a 15:50')" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" />
      <button v-else type="button" class="dc-go" :aria-label="t('Assistir ao trecho, 14:00 a 15:50')" @click="play">
        <img :src="poster" alt="" loading="lazy" decoding="async" width="1280" height="720">
        <span class="dc-pl" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path fill="currentColor" d="M8 5.2v13.6L19 12z" /></svg></span>
        <span class="mono dc-t">{{ t('Trecho') }} 14:00 – 15:50 · 1 min 50 s</span>
      </button>
    </div>
    <div class="dc-bar mono">
      <button v-if="on" type="button" class="dc-b" @click="run++">{{ t('Rever o trecho') }}</button>
      <a class="dc-b ext-ind" :href="FILM_URL + '?t=840'" target="_blank" rel="noopener">{{ t('Filme completo, a partir de 14:00') }}</a>
    </div>
    <figcaption class="mono dc-c">{{ t('Crédito') }}: {{ FILM_TITLE }}, Bhumisparsha School. {{ t('O vídeo é carregado do YouTube só quando você aperta play. O player do YouTube traz play/pause, barra de progresso e som.') }}</figcaption>
    <details class="dc-q">
      <summary class="mono">{{ t('Falas neste trecho') }}</summary>
      <p class="mono dc-n">{{ t('Transcrição automática do YouTube. São afirmações de participantes do filme, não da equipe do site.') }}</p>
      <blockquote v-for="q in DAM_QUOTES" :key="q.t"><p class="display">“{{ en ? q.en : q.pt }}”</p><footer class="mono">PRATA ATIVA · <a :href="FILM_URL + '?t=' + sec(q.t)" target="_blank" rel="noopener">{{ q.t }}</a></footer></blockquote>
    </details>
  </figure>
</template>

<script setup lang="ts">
import { DAM_QUOTES } from '~/content/dam'
import { FILM_URL, FILM_TITLE } from '~/content/film'
// Excerpt 14:00 to 15:50 of the film = 840 s to 950 s. The YouTube player is created only after the first click.
const START = 840, END = 950
const { t, locale } = useLocale()
const en = computed(() => locale.value === 'en')
const img = useImg()
const poster = img('sc-13')
const on = ref(false), run = ref(0)
const id = FILM_URL.split('/').pop()
const src = computed(() => `https://www.youtube-nocookie.com/embed/${id}?start=${START}&end=${END}&autoplay=1&playsinline=1&rel=0&modestbranding=1&cc_load_policy=0&hl=${en.value ? 'en' : 'pt-BR'}`)
const play = () => { on.value = true }
const sec = (m: string) => m.split(':').reduce((a, x) => a * 60 + +x, 0)
</script>

<style scoped>
.dc { margin:0 0 clamp(2rem, 5vw, 3.5rem); max-width:62rem }
.dc-box { position:relative; aspect-ratio:16/9; border-radius:24px; overflow:hidden; background:#000; border:1px solid rgba(239,234,226,.3) }
.dc-fr { position:absolute; inset:0; width:100%; height:100%; border:0 }
.dc-go { position:absolute; inset:0; width:100%; height:100%; padding:0; border:0; cursor:pointer; background:#000; color:#fff }
.dc-go img { width:100%; height:100%; object-fit:cover; opacity:.78; transition:opacity .3s } .dc-go:hover img { opacity:.95 }
.dc-pl { position:absolute; left:50%; top:50%; width:76px; height:76px; margin:-38px 0 0 -38px; display:grid; place-items:center; border-radius:50%; background:var(--acc); color:#fff; box-shadow:0 8px 28px rgba(0,0,0,.4); transition:transform .25s } .dc-go:hover .dc-pl { transform:scale(1.07) }
.dc-t { position:absolute; left:14px; bottom:14px; padding:.45rem .8rem; border-radius:99px; background:rgba(12,9,18,.78); font-size:.78rem; letter-spacing:.06em }
.dc-bar { display:flex; flex-wrap:wrap; gap:.5rem; margin:.8rem 0 0 }
.dc-b { min-height:44px; display:inline-flex; align-items:center; padding:0 1rem; border:1px solid rgba(239,234,226,.5); border-radius:99px; background:transparent; color:#efeae2; font:inherit; font-size:.8125rem; letter-spacing:.04em; text-decoration:none; cursor:pointer } .dc-b:hover { background:#efeae2; color:#0c0912 }
.dc-c { margin:.8rem 0 0; font-size:.8125rem; line-height:1.5; color:var(--mut); text-transform:none; letter-spacing:.02em }
.dc-q { margin-top:1rem; border-top:1px solid var(--hair); padding-top:.6rem } .dc-q summary::before { content:"+"; margin-right:.6rem; color:var(--acc) } .dc-q[open] summary::before { content:"\2212" } .dc-q summary { min-height:44px; display:flex; align-items:center; cursor:pointer; color:#efeae2 }
.dc-n { font-size:.8125rem; color:var(--mut); text-transform:none; letter-spacing:.02em; max-width:60ch }
.dc-q blockquote { margin:1rem 0; border-left:2px solid var(--acc); padding-left:1.1rem } .dc-q blockquote p { font-size:clamp(1.3rem, 3.4vw, 2rem); line-height:1.1; margin:0 0 .5rem } .dc-q footer { color:var(--mut) } .dc-q footer a { color:inherit }
</style>
