<template>
  <button type="button" class="vl" :class="{ on: liked, pop }" :aria-pressed="liked" :aria-label="`${label}, ${count}`" :disabled="busy" @click.stop.prevent="toggle">
    <svg class="vl-i" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.4 1 4.4 2.5h2.4C14.2 6 15.6 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z" /></svg>
    <span class="vl-n mono" aria-hidden="true">{{ count }}</span>
  </button>
</template>

<script setup lang="ts">
// Anonymous like. Local state first; when the API answers, it replaces the local state. Errors keep the local state.
const props = withDefaults(defineProps<{ kind: 'story' | 'profile'; id: string; label?: string }>(), { label: 'Curtir' })
const base = useApiBase()
const liked = ref(false), count = ref(0), busy = ref(false), pop = ref(false)
const KEY = 'vo-like-token'
const LOCAL = 'vo-likes-local'
const token = () => { try { let k = localStorage.getItem(KEY); if (!k) { k = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem(KEY, k) } return k } catch { return '' } }
const ref_ = computed(() => `${props.kind}:${props.id}`)
const loadLocal = () => { try { liked.value = !!JSON.parse(localStorage.getItem(LOCAL) || '{}')[ref_.value] } catch {} }
const saveLocal = () => { try { const o = JSON.parse(localStorage.getItem(LOCAL) || '{}'); if (liked.value) o[ref_.value] = 1; else delete o[ref_.value]; localStorage.setItem(LOCAL, JSON.stringify(o)) } catch {} }
const url = () => `${base}/api/likes/${props.kind}/${encodeURIComponent(props.id)}`
onMounted(async () => {
  loadLocal()
  const tk = token()
  try { const r = await fetch(`${url()}?token=${tk}`); if (r.ok) { const j = await r.json(); count.value = j.count; liked.value = !!j.liked } } catch {}
})
const toggle = async () => {
  const next = !liked.value, prev = { l: liked.value, c: count.value }
  liked.value = next; count.value = Math.max(0, count.value + (next ? 1 : -1)); saveLocal()
  if (next) { pop.value = true; setTimeout(() => (pop.value = false), 450) }
  busy.value = true
  try {
    const r = await fetch(url(), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(next ? { token: token() } : { token: token(), liked: false }) })
    if (r.ok) { const j = await r.json(); count.value = j.count; liked.value = !!j.liked; saveLocal() }
    else if (r.status === 429) { liked.value = prev.l; count.value = prev.c; saveLocal() }
  } catch { /* offline or API not live yet: keep local state */ }
  busy.value = false
}
</script>

<style scoped>
.vl { display:inline-flex; align-items:center; gap:.4rem; min-height:44px; min-width:44px; padding:0 .8rem; border-radius:99px; border:1px solid var(--hair); background:transparent; color:inherit; cursor:pointer; font:inherit }
.vl-i { fill:none; stroke:currentColor; stroke-width:1.8; stroke-linejoin:round; transition:fill .2s, stroke .2s }
.vl.on { color:var(--acc-t); border-color:var(--acc-t) } .vl.on .vl-i { fill:currentColor }
.vl.pop .vl-i { animation:vlp .45s cubic-bezier(.3,1.6,.5,1) }
.vl:focus-visible { outline:2px solid var(--acc); outline-offset:2px }
.vl-n { font-size:.8rem; font-variant-numeric:tabular-nums }
@keyframes vlp { 0% { transform:scale(1) } 40% { transform:scale(1.35) } 100% { transform:scale(1) } }
@media (prefers-reduced-motion: reduce) { .vl.pop .vl-i { animation:none } }
</style>
