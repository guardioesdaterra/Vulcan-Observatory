<template>
  <main class="ai">
    <PageHead kicker="Admin" title="Interface do site" lede="Painel de cultura, sprites em pixel art e cabeçalho. Cada alteração vale só depois de salvar; Restaurar volta ao padrão do site." />
    <p v-if="state === 'out'" class="mono ai-msg">Entre com uma conta de administrador para editar.</p>
    <p v-else-if="state === 'denied'" class="mono ai-msg">Esta conta não é administradora.</p>
    <div v-else-if="state === 'ok'" class="ai-w">
      <nav class="ai-tabs" role="tablist">
        <button v-for="k in KEYS" :key="k.id" type="button" role="tab" :aria-selected="tab === k.id" :class="{ on: tab === k.id }" @click="tab = k.id">{{ k.l }}</button>
      </nav>
      <p v-if="msg" class="mono ai-note" role="status">{{ msg }}</p>

      <!-- Painel de cultura -->
      <section v-show="tab === 'culture-panel'">
        <article v-for="(b, bi) in cp.blocks" :key="b.key" class="ai-card">
          <header class="ai-row">
            <b class="display">{{ BLOCK_LABEL[b.key] }}</b>
            <button type="button" class="ai-b" :disabled="bi === 0" @click="move(cp.blocks, bi, -1)">Subir</button>
            <button type="button" class="ai-b" :disabled="bi === cp.blocks.length - 1" @click="move(cp.blocks, bi, 1)">Descer</button>
            <label class="ai-ck"><input v-model="b.hidden" type="checkbox" /> Ocultar bloco</label>
          </header>
          <div class="ai-grid">
            <label>Título PT<input v-model="b.title_pt" type="text" maxlength="120" :placeholder="BLOCK_LABEL[b.key]" /></label>
            <label>Título EN<input v-model="b.title_en" type="text" maxlength="120" /></label>
          </div>
          <div class="ai-grid">
            <label>Largura do bloco: {{ b.span }} de 6 colunas<input v-model.number="b.span" type="range" min="1" max="6" step="1" /></label>
            <label>Largura dos cartões: {{ b.card_w ? b.card_w + 'px' : 'padrão' }}<input v-model.number="b.card_w" type="range" min="0" max="480" step="20" /></label>
          </div>
          <h4 class="mono">Itens do acervo ({{ b.items.length }})</h4>
          <ul class="ai-items">
            <li v-for="(it, ii) in b.items" :key="it.name + ii" :class="{ off: it.hidden, over: dragOver === b.key + ii }" draggable="true" @dragstart="drag = { k: b.key, i: ii }" @dragover.prevent="dragOver = b.key + ii" @dragleave="dragOver = ''" @drop.prevent="dropItem(b, ii)" @dragend="drag = null; dragOver = ''">
              <div class="ai-row">
                <span class="ai-n">{{ it.name }}</span>
                <button type="button" class="ai-b" :disabled="ii === 0" @click="move(b.items, ii, -1)">Subir</button>
                <button type="button" class="ai-b" :disabled="ii === b.items.length - 1" @click="move(b.items, ii, 1)">Descer</button>
                <label class="ai-sz">Tamanho {{ it.size }}x<input v-model.number="it.size" type="range" min="1" max="3" step="1" /></label>
                <label class="ai-ck"><input v-model="it.hidden" type="checkbox" /> Ocultar</label>
                <button type="button" class="ai-b" @click="it._open = !it._open">{{ it._open ? 'Fechar' : 'Editar' }}</button>
              </div>
              <div v-if="it._open" class="ai-grid">
                <label>Foto (https ou /caminho)<input v-model="it.img" type="text" /></label>
                <label>Crédito<input v-model="it.credit" type="text" maxlength="160" /></label>
                <label>Link<input v-model="it.href" type="text" /></label>
                <label class="wide">Descrição<textarea v-model="it.desc" rows="3" /></label>
              </div>
            </li>
          </ul>
          <h4 class="mono">Itens adicionados</h4>
          <div v-for="(x, xi) in b.extra" :key="'x' + xi" class="ai-grid ai-extra">
            <label>Nome<input v-model="x.name" type="text" maxlength="160" /></label>
            <label>Cidade<input v-model="x.city" type="text" maxlength="80" /></label>
            <label>Foto<input v-model="x.img" type="text" /></label>
            <label>Crédito<input v-model="x.credit" type="text" maxlength="160" /></label>
            <label>Link<input v-model="x.href" type="text" /></label>
            <label class="wide">Descrição<textarea v-model="x.desc" rows="2" /></label>
            <button type="button" class="ai-b" @click="b.extra.splice(xi, 1)">Remover item</button>
          </div>
          <button type="button" class="ai-b" @click="b.extra.push({ name: '', city: '', desc: '', href: '', img: '', credit: '' })">Adicionar item</button>
        </article>
      </section>

      <!-- Sprites -->
      <section v-show="tab === 'ornaments'" class="ai-card">
        <label class="ai-ck"><input v-model="orn.enabled" type="checkbox" /> Mostrar pixel art na página</label>
        <label class="ai-ck"><input v-model="orn.wolf.on" type="checkbox" /> Lobo-guará correndo</label>
        <label>Velocidade do lobo: {{ orn.wolf.speed_s }}s por travessia<input v-model.number="orn.wolf.speed_s" type="range" min="20" max="180" step="2" /></label>
        <label class="ai-ck"><input v-model="orn.sway.on" type="checkbox" /> Bosques balançando</label>
        <label class="ai-ck"><input v-model="orn.clouds.on" type="checkbox" /> Nuvens à deriva</label>
        <h4 class="mono">Moldura de padrões ao redor da tela</h4>
        <label class="ai-ck"><input v-model="orn.frame.on" type="checkbox" /> Mostrar moldura</label>
        <label>Intensidade: {{ orn.frame.intensity }}x<input v-model.number="orn.frame.intensity" type="range" min="0.25" max="4" step="0.05" /></label>
        <label>Estilo<select v-model="orn.frame.style"><option value="mix">Xadrez e listras</option><option value="stripes">Listras</option><option value="dots">Meio-tom</option><option value="checker">Xadrez</option></select></label>
        <h4 class="mono">Tamanho e posição</h4>
        <label>Nuvens ficam em<select v-model="orn.place.clouds"><option value="bottom">Embaixo</option><option value="top">No topo</option></select></label>
        <label>Flores ficam em<select v-model="orn.place.flowers"><option value="top">No topo</option><option value="bottom">Embaixo (acima das cachoeiras)</option></select></label>
        <label>Cachoeiras (cantos de baixo): {{ orn.size.casc }}x<input v-model.number="orn.size.casc" type="range" min="0.25" max="4" step="0.05" /></label>
        <label>Quanto vaza para fora da tela: {{ orn.size.casc_bleed }}x<input v-model.number="orn.size.casc_bleed" type="range" min="0.25" max="4" step="0.05" /></label>
        <label>Bosques e flor: {{ orn.size.peg }}x<input v-model.number="orn.size.peg" type="range" min="0.25" max="4" step="0.05" /></label>
        <label>Lobo-guará: {{ orn.size.wolf }}x<input v-model.number="orn.size.wolf" type="range" min="0.25" max="4" step="0.05" /></label>
        <h4 class="mono">Sprites das margens</h4>
        <label v-for="s in SPRITES" :key="s.k" class="ai-ck"><input v-model="orn.sprites[s.k]" type="checkbox" /> {{ s.l }}</label>
      </section>

      <!-- Cabeçalho -->
      <section v-show="tab === 'header'" class="ai-card">
        <label>Cabeçalho no modo claro sobre a hero
          <select v-model="hd.light_style"><option value="paper">Pílula clara (papel)</option><option value="glass">Vidro escuro (anterior)</option></select>
        </label>
      </section>

      <footer class="ai-foot">
        <button type="button" class="btn sm lava" :disabled="busy" @click="save">Salvar</button>
        <button type="button" class="btn sm line" :disabled="busy" @click="reset">Restaurar padrão</button>
        <NuxtLink to="/" class="btn sm line">Ver o site</NuxtLink>
      </footer>
    </div>
    <p v-else class="mono ai-msg">Carregando…</p>
  </main>
</template>

<script setup lang="ts">
useHead({ title: 'Interface do site · Admin', meta: [{ name: 'robots', content: 'noindex' }] })
const base = useRuntimeConfig().app.baseURL
const KEYS = [{ id: 'culture-panel', l: 'Painel de cultura' }, { id: 'ornaments', l: 'Pixel art' }, { id: 'header', l: 'Cabeçalho' }] as const
const BLOCK_KEYS = ['pontos_cultura', 'espacos', 'turismo', 'coletivos']
const BLOCK_LABEL: Record<string, string> = { pontos_cultura: 'Pontos de cultura', espacos: 'Espaços culturais', turismo: 'Pontos turísticos', coletivos: 'Coletivos e pessoas' }
const SPRITES = [{ k: 'casc_a', l: 'Cachoeira esquerda' }, { k: 'casc_b', l: 'Cachoeira direita' }, { k: 'grove_a', l: 'Bosque direito' }, { k: 'grove_b', l: 'Bosque esquerdo' }, { k: 'ipe', l: 'Flor de ipê' }, { k: 'serra', l: 'Serra distante' }]
const state = ref<'load' | 'ok' | 'out' | 'denied'>('load')
const tab = ref<string>('culture-panel')
const msg = ref('')
const busy = ref(false)
const cp = reactive<{ blocks: any[] }>({ blocks: [] })
const orn = reactive<any>({ enabled: true, wolf: { on: true, speed_s: 64 }, sway: { on: true }, clouds: { on: true }, sprites: {}, frame: { on: true, intensity: 1, style: 'mix' }, place: { clouds: 'bottom', flowers: 'top' }, size: { peg: 1, casc: 1, casc_bleed: 1, wolf: 1 } })
const hd = reactive<any>({ light_style: 'paper' })
let built: Record<string, any[]> = {}

const drag = ref<{ k: string; i: number } | null>(null), dragOver = ref('')
const dropItem = (b: any, to: number) => { if (!drag.value || drag.value.k !== b.key || drag.value.i === to) return; const [x] = b.items.splice(drag.value.i, 1); b.items.splice(to, 0, x); drag.value = null; dragOver.value = '' }
const move = (arr: any[], i: number, d: number) => { const j = i + d; if (j < 0 || j >= arr.length) return; const [x] = arr.splice(i, 1); arr.splice(j, 0, x) }

function loadCp(saved: any) {
  const ov = new Map<string, any>((saved?.blocks || []).map((b: any) => [b.key, b]))
  const order = [...BLOCK_KEYS].sort((a, b) => ((ov.get(a)?.order || BLOCK_KEYS.indexOf(a) + 1) - (ov.get(b)?.order || BLOCK_KEYS.indexOf(b) + 1)))
  cp.blocks = order.map((k) => {
    const o = ov.get(k) || {}
    const per = new Map<string, any>((o.items || []).map((x: any) => [x.name, x]))
    const names = (built[k] || []).map((i: any) => i.name)
    const items = names.map((n: string, idx: number) => { const x = per.get(n) || {}; return { name: n, size: x.size || 1, hidden: x.hidden === true, img: x.img || '', credit: x.credit || '', desc: x.desc || '', href: x.href || '', _o: x.order || idx + 1, _open: false } })
    items.sort((a: any, b: any) => a._o - b._o)
    return { key: k, span: o.span || 6, card_w: o.card_w || 0, hidden: o.hidden === true, title_pt: o.title_pt || '', title_en: o.title_en || '', items, extra: (o.extra || []).map((e: any) => ({ name: e.name, city: e.city || '', desc: e.desc || '', href: e.href || '', img: e.img || '', credit: e.credit || '' })) }
  })
}
const loadOrn = (o: any) => { orn.frame = { on: o?.frame?.on !== false, intensity: o?.frame?.intensity || 1, style: o?.frame?.style || 'mix' }; orn.place = { clouds: o?.place?.clouds || 'bottom', flowers: o?.place?.flowers || 'top' }; orn.size = { peg: o?.size?.peg || 1, casc: o?.size?.casc || 1, casc_bleed: o?.size?.casc_bleed ?? 1, wolf: o?.size?.wolf || 1 }; orn.enabled = o?.enabled !== false; orn.wolf = { on: o?.wolf?.on !== false, speed_s: o?.wolf?.speed_s || 64 }; orn.sway = { on: o?.sway?.on !== false }; orn.clouds = { on: o?.clouds?.on !== false }; orn.sprites = Object.fromEntries(SPRITES.map((s) => [s.k, o?.sprites?.[s.k] !== false])) }
const loadHd = (o: any) => { hd.light_style = o?.light_style || 'paper' }
const apply = (key: string, doc: any) => { if (key === 'culture-panel') loadCp(doc); else if (key === 'ornaments') loadOrn(doc); else loadHd(doc) }

const docFor = (key: string) => {
  if (key === 'culture-panel') return { blocks: cp.blocks.map((b, bi) => {
    const o: any = { key: b.key, hidden: !!b.hidden, span: b.span || 6, card_w: b.card_w || 0, order: bi + 1, items: b.items.map((it: any, ii: number) => { const x: any = { name: it.name, hidden: !!it.hidden, order: ii + 1, size: it.size || 1 }; if (it.img) x.img = it.img; if (it.credit) x.credit = it.credit; if (it.desc) x.desc = it.desc; if (it.href) x.href = it.href; return x }), extra: b.extra.filter((e: any) => e.name.trim()).map((e: any) => ({ ...e, img: e.img || undefined })) }
    if (b.title_pt) o.title_pt = b.title_pt; if (b.title_en) o.title_en = b.title_en
    return o
  }) }
  if (key === 'ornaments') return { enabled: orn.enabled, wolf: { ...orn.wolf }, sway: { ...orn.sway }, clouds: { ...orn.clouds }, sprites: { ...orn.sprites }, size: { ...orn.size }, place: { ...orn.place }, frame: { ...orn.frame } }
  return { light_style: hd.light_style }
}

async function refresh() {
  const r: any = await vulcanApi('/admin/site-config').catch(() => null)
  const cfgs = r?.configs || r || {}
  for (const k of KEYS) apply(k.id, (cfgs[k.id] && (cfgs[k.id].doc || cfgs[k.id])) || {})
}
async function save() {
  busy.value = true; msg.value = ''
  try {
    const r: any = await vulcanApi(`/admin/site-config/${tab.value}`, { method: 'PUT', body: JSON.stringify(docFor(tab.value)) })
    apply(tab.value, r?.doc || docFor(tab.value))
    useSiteConfig().value = { ...useSiteConfig().value, [tab.value]: r?.doc || docFor(tab.value) }
    msg.value = `Salvo (versão ${r?.version ?? '?'}). O site público atualiza em até 1 minuto.`
  } catch (e: any) { msg.value = 'Não salvou: ' + (e?.data?.error || e?.data?.message || e?.message || 'erro') }
  busy.value = false
}
async function reset() {
  busy.value = true; msg.value = ''
  try { await vulcanApi(`/admin/site-config/${tab.value}/reset`, { method: 'POST', body: '{}' }); apply(tab.value, {}); msg.value = 'Restaurado ao padrão.' } catch (e: any) { msg.value = 'Não restaurou: ' + (e?.data?.error || e?.message || 'erro') }
  busy.value = false
}

onMounted(async () => {
  const me = await fetchVulcanMe()
  if (me.kind !== 'me') { state.value = 'out'; return }
  if (!me.me.isAdmin) { state.value = 'denied'; return }
  try { built = (await $fetch<any>(`${base}data/culture-panel.json`)).blocks || {} } catch { built = {} }
  await refresh()
  state.value = 'ok'
})
</script>

<style scoped>
.ai { max-width: 980px; padding-bottom: 5rem }
.ai-msg, .ai-note { color: var(--mut); margin: 1rem 0 }
.ai-tabs { display: flex; gap: 6px; margin: 1rem 0 }
.ai-tabs button { border: 1px solid var(--hair); background: transparent; color: inherit; padding: 8px 16px; border-radius: 99px; cursor: pointer; font: 500 .85rem var(--sans) }
.ai-tabs button.on { background: var(--ink); color: var(--bg); border-color: var(--ink) }
.ai-card { border: 1px solid var(--hair); border-radius: 16px; padding: 1.1rem; margin-bottom: 1rem; display: flex; flex-direction: column; gap: .7rem }
.ai-row { display: flex; align-items: center; gap: .6rem; flex-wrap: wrap }
.ai-n { flex: 1 1 14rem; min-width: 0; font-weight: 500 }
.ai-b { border: 1px solid var(--hair); background: transparent; color: inherit; padding: 6px 12px; border-radius: 99px; cursor: pointer; font: 500 .78rem var(--sans); align-self: flex-start }
.ai-b:disabled { opacity: .35; cursor: default }
.ai-ck { display: inline-flex; align-items: center; gap: .4rem; font-size: .9rem }
.ai-items li.over { box-shadow: inset 0 2px 0 var(--acc) }
.ai-sz { display:inline-flex; gap:6px; align-items:center; font-size:.72rem }
.ai-items { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px }
.ai-items li { border-top: 1px solid var(--hair); padding: .5rem 0 }
.ai-items li.off .ai-n { opacity: .45; text-decoration: line-through }
.ai-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: .6rem; margin-top: .5rem }
.ai-grid .wide { grid-column: 1 / -1 }
.ai label { display: flex; flex-direction: column; gap: 4px; font-size: .78rem; color: var(--mut) }
.ai label.ai-ck { flex-direction: row; color: inherit }
.ai input[type=text], .ai textarea, .ai select { background: transparent; border: 1px solid var(--hair); border-radius: 10px; padding: 8px 10px; color: var(--ink); font: 400 .92rem var(--sans) }
.ai h4 { margin: .6rem 0 0; color: var(--mut) }
.ai-extra { border-top: 1px dashed var(--hair); padding-top: .6rem }
.ai-foot { position: sticky; bottom: 0; display: flex; gap: .6rem; padding: .8rem 0; background: var(--bg) }
</style>
