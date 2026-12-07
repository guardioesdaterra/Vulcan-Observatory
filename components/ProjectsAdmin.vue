<template>
  <section class="pa">
    <p class="mono small mut">{{ t('Projetos aprovados aparecem na lista pública. Para editar, escolha um projeto ou crie um novo. Responsável: o ID (UUID) da pessoa ou do lugar.') }}</p>
    <div class="pa-pick"><select v-model="sel" :aria-label="t('Projeto')" @change="pick"><option value="">{{ t('Novo projeto') }}</option><option v-for="p in list" :key="p.id" :value="p.id">{{ p.title }}</option></select></div>
    <form class="pa-f" @submit.prevent="save">
      <label>{{ t('Título') }}<input v-model="f.title" required maxlength="200"></label>
      <label>{{ t('Resumo') }}<textarea v-model="f.summary" rows="2" maxlength="500" /></label>
      <div class="pa-row">
        <label>{{ t('Responsável') }}<select v-model="f.owner_type"><option value="person">{{ t('Pessoa') }}</option><option value="place">{{ t('Lugar') }}</option></select></label>
        <label>ID<input v-model="f.owner_id" required pattern="[0-9a-fA-F-]{36}" placeholder="uuid"></label>
      </div>
      <div class="pa-row">
        <label>{{ t('Cidade') }}<input v-model="f.city" maxlength="120"></label>
        <label>{{ t('Áreas (separadas por vírgula)') }}<input v-model="f.areas"></label>
      </div>
      <div class="pa-row">
        <label>Status<select v-model="f.status"><option value="pending">pending</option><option value="approved">approved</option><option value="draft">draft</option><option value="hidden">hidden</option></select></label>
        <label>{{ t('Destaque (número, opcional)') }}<input v-model="f.rank" inputmode="numeric"></label>
      </div>
      <fieldset v-for="(b, i) in f.blocks" :key="i" class="pa-b">
        <legend class="mono">{{ t('Bloco') }} {{ i + 1 }}</legend>
        <div class="pa-row">
          <label>{{ t('Tipo') }}<select v-model="b.type"><option v-for="x in TYPES" :key="x">{{ x }}</option></select></label>
          <label>{{ t('Título') }}<input v-model="b.title" maxlength="120"></label>
        </div>
        <label>{{ t('Texto') }}<textarea v-model="b.body" rows="3" maxlength="4000" /></label>
        <label>{{ t('Itens (JSON, opcional)') }}<textarea v-model="b.items" rows="3" class="mono" spellcheck="false" placeholder='[{"role":"Direção","name":"..."}]' /></label>
        <div class="pa-row"><button type="button" class="btn line sm" :disabled="i === 0" @click="move(i, -1)">↑</button><button type="button" class="btn line sm" :disabled="i === f.blocks.length - 1" @click="move(i, 1)">↓</button><button type="button" class="btn line sm" @click="f.blocks.splice(i, 1)">{{ t('Remover bloco') }}</button></div>
      </fieldset>
      <button type="button" class="btn line" @click="f.blocks.push({ type: 'texto', title: '', body: '', items: '' })">+ {{ t('Adicionar bloco') }}</button>
      <label>{{ t('Fontes (uma por linha: nome | https://link)') }}<textarea v-model="f.sources" rows="3" /></label>
      <p v-if="msg" class="mono small" role="status">{{ msg }}</p>
      <button type="submit" class="btn lava" :disabled="busy">{{ busy ? t('Salvando…') : t('Salvar projeto') }}</button>
    </form>
  </section>
</template>

<script setup lang="ts">
import { vulcanApi } from '~/composables/useVulcanAuth'
const { t } = useLocale()
const api = useApiBase()
const TYPES = ['descricao', 'texto', 'ficha_tecnica', 'cronograma', 'contribuicao', 'links', 'galeria']
type Blk = { type: string; title: string; body: string; items: string }
const blank = () => ({ id: '', title: '', summary: '', owner_type: 'person', owner_id: '', city: '', areas: '', status: 'pending', rank: '', blocks: [] as Blk[], sources: '' })
const f = reactive(blank()), sel = ref(''), list = ref<any[]>([]), msg = ref(''), busy = ref(false)
async function loadList() { try { list.value = (await $fetch<{ projects: any[] }>(`${api}/api/projects`)).projects || [] } catch { /* list optional */ } }
function pick() {
  const p = list.value.find((x) => x.id === sel.value)
  Object.assign(f, blank())
  if (!p) return
  Object.assign(f, { id: p.id, title: p.title, summary: p.summary || '', owner_type: p.owner_type, owner_id: p.owner_id, city: p.city || '', areas: (p.areas || []).join(', '), status: 'approved', rank: p.featured_rank ?? '',
    blocks: (p.blocks || []).map((b: any) => ({ type: b.type, title: b.title || '', body: b.body || '', items: b.items?.length ? JSON.stringify(b.items) : '' })),
    sources: (p.sources || []).map((s: any) => `${s.system}${s.url ? ' | ' + s.url : ''}`).join('\n') })
}
function move(i: number, d: number) { const a = f.blocks; [a[i], a[i + d]] = [a[i + d]!, a[i]!] }
async function save() {
  msg.value = ''
  let blocks
  try { blocks = f.blocks.map((b) => ({ type: b.type, title: b.title || undefined, body: b.body || undefined, items: b.items.trim() ? JSON.parse(b.items) : undefined })) }
  catch { msg.value = t('JSON inválido em um bloco.'); return }
  const sources = f.sources.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [system, url] = l.split('|').map((x) => x.trim()); return { system, url } })
  busy.value = true
  try {
    const r = await vulcanApi<{ project: any }>('/admin/projects', { method: 'POST', body: { id: f.id || undefined, title: f.title, summary: f.summary, owner_type: f.owner_type, owner_id: f.owner_id, city: f.city, areas: f.areas.split(',').map((x) => x.trim()).filter(Boolean), status: f.status, featured_rank: f.rank === '' ? null : Number(f.rank), blocks, sources } })
    f.id = r.project?.id || f.id; msg.value = t('Salvo.'); loadList()
  } catch { msg.value = t('Não foi possível salvar.') } finally { busy.value = false }
}
onMounted(loadList)
</script>

<style scoped>
.pa { display: grid; gap: 1rem; max-width: 760px } .pa-pick select, .pa-f input, .pa-f select, .pa-f textarea { width: 100%; min-height: 44px; border: 1px solid var(--hair); border-radius: 14px; background: var(--surface); color: var(--ink); padding: .6rem .9rem; font: inherit; font-size: 14px }
.pa-f { display: grid; gap: .8rem } .pa-f label { display: grid; gap: .3rem; font-size: 12px; letter-spacing: .04em } .pa-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: .6rem; align-items: end }
.pa-b { border: 1px solid var(--hair); border-radius: 18px; padding: .9rem; display: grid; gap: .7rem; margin: 0; min-width: 0 } .pa-b legend { padding: 0 .4rem; font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase }
</style>
