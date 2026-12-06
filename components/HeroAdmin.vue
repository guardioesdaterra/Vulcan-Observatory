<template>
  <section class="ha" aria-labelledby="ha-t">
    <header class="ha-top">
      <div>
        <h2 id="ha-t" class="display ha-h">{{ t('Destaques da Região') }}</h2>
        <p class="ha-lede">{{ t('Os cartões que giram no topo da home. Arraste para mudar a ordem; campo vazio mantém o texto padrão do site.') }}</p>
      </div>
      <div class="ha-tools">
        <div class="seg" role="group" :aria-label="t('Idioma da visualização')"><button v-for="L in LANGS" :key="L" type="button" :class="{ on: lang === L }" :aria-pressed="lang === L" @click="lang = L">{{ L.toUpperCase() }}</button></div>
        <button class="btn line" type="button" @click="addCustom">{{ t('Adicionar destaque') }}</button>
        <button class="btn" type="button" :disabled="!orderDirty || busy === '*'" @click="saveOrder">{{ busy === '*' ? t('Enviando…') : t('Salvar ordem') }}</button>
      </div>
    </header>
    <p v-if="offline" class="note warn mono">{{ t('Painel indisponível no momento (API fora do ar). Tente de novo em instantes.') }}</p>
    <p v-if="orderDirty" class="note mono">{{ t('A ordem mudou e ainda não foi salva.') }}</p>

    <!-- Seleção dinâmica: turn a published post into a hero highlight. -->
    <section class="dyn" aria-labelledby="dyn-t">
      <h3 id="dyn-t" class="mono dyn-h">{{ t('Seleção dinâmica') }}</h3>
      <p class="dyn-p">{{ t('Escolha um post publicado para virar destaque no topo da home. O cartão é criado já preenchido; revise e salve.') }}</p>
      <div class="dyn-row">
        <select v-model="pickPost" :aria-label="t('Post para destacar')">
          <option value="" disabled>{{ t('Escolher post…') }}</option>
          <option v-for="p in dynPosts" :key="p.slug" :value="p.slug">{{ p.title_pt }}</option>
        </select>
        <button class="btn line" type="button" :disabled="!pickPost" @click="addPostHighlight">{{ t('Adicionar como destaque') }}</button>
      </div>
      <p v-if="!dynPosts.length" class="mono small mut">{{ t('Nenhum post publicado ainda. Posts nascem em /posts.') }}</p>
    </section>

    <ol class="grid" @dragover.prevent>
      <li v-for="(e, i) in entries" :key="e.id" class="hcard" :class="{ off: e.f.hidden, over: overId === e.id && dragId !== e.id }" draggable="true"
        @dragstart="onDragStart($event, e.id)" @dragend="dragId = overId = ''" @dragenter.prevent="overId = e.id" @drop.prevent="onDrop(e.id)">
        <div class="thumb" :style="{ backgroundImage: `url(${img(imgOf(e))})` }">
          <span class="num mono">{{ String(i + 1).padStart(2, '0') }}</span>
          <span class="mv"><span class="grip" :title="t('Arraste para reordenar')" aria-hidden="true">⠿</span>
            <button type="button" class="ib" :aria-label="t('Mover para antes')" :disabled="i === 0" @click="move(i, -1)">←</button>
            <button type="button" class="ib" :aria-label="t('Mover para depois')" :disabled="i === entries.length - 1" @click="move(i, 1)">→</button></span>
          <span class="badges mono">
            <i v-if="e.def?.auto">{{ t('automático') }}</i><i v-if="!e.def">{{ t('personalizado') }}</i><i v-if="e.saved && e.def">{{ t('editado') }}</i><i v-if="e.f.hidden" class="hid">{{ t('oculto') }}</i>
          </span>
        </div>
        <div class="body">
          <p class="mono k">{{ eff(e, 'kicker', lang) || '—' }}</p>
          <h3 class="display ti">{{ eff(e, 'title', lang) || t('Sem título') }}</h3>
          <p class="tx">{{ eff(e, 'text', lang) }}</p>
        </div>
        <div class="acts">
          <button type="button" class="btn sm" @click="openEdit(e)">{{ t('Editar') }}</button>
          <button type="button" class="btn line sm" :disabled="busy === e.id" @click="toggleHide(e)">{{ e.f.hidden ? t('Mostrar') : t('Ocultar') }}</button>
          <button type="button" class="btn line sm" @click="duplicate(e)">{{ t('Duplicar') }}</button>
        </div>
      </li>
    </ol>
    <p v-if="toast" class="toast mono" role="status">{{ toast }}</p>

    <Teleport to="body">
      <div v-if="ed" class="dr-wrap" @mousedown.self="tryClose">
        <div ref="drawer" class="dr" role="dialog" aria-modal="true" aria-labelledby="dr-t" tabindex="-1" @keydown="onKey">
          <header class="dr-h">
            <div><p class="mono k">{{ ed.def ? t('Destaque padrão') + ' · ' + ed.id : t('Destaque personalizado') }}</p><h3 id="dr-t" class="display">{{ eff2(ed, draft, 'title', lang) || t('Novo destaque') }}</h3></div>
            <button ref="closeBtn" type="button" class="x" :aria-label="t('Fechar')" @click="tryClose">×</button>
          </header>
          <div class="dr-b">
            <div class="pv-col">
              <div class="pv-bar">
                <div class="seg" role="group" :aria-label="t('Idioma da visualização')"><button v-for="L in LANGS" :key="L" type="button" :class="{ on: lang === L }" :aria-pressed="lang === L" @click="lang = L">{{ L.toUpperCase() }}</button></div>
                <div class="seg" role="group" :aria-label="t('Tela')"><button type="button" :class="{ on: frame === 'd' }" @click="frame = 'd'">{{ t('Computador') }}</button><button type="button" :class="{ on: frame === 'm' }" @click="frame = 'm'">{{ t('Celular') }}</button></div>
              </div>
              <div class="pv" :class="frame">
                <div class="pv-img" :style="{ backgroundImage: `url(${img(draft.img || ed.def?.img || 'sc-03')})` }" />
                <div class="pv-shade" />
                <div class="pv-card">
                  <p class="mono pv-k">{{ t('Destaques da Região') }} · {{ String(Math.max(1, entries.findIndex((x) => x.id === ed!.id) + 1)).padStart(2, '0') }} / {{ String(entries.length).padStart(2, '0') }}</p>
                  <p class="mono pv-t">{{ eff2(ed, draft, 'kicker', lang) }}</p>
                  <h4 class="display pv-ti">{{ eff2(ed, draft, 'title', lang) || '…' }}</h4>
                  <p class="pv-tx">{{ eff2(ed, draft, 'text', lang) }}</p>
                  <p class="pv-act"><span class="pv-go mono">{{ eff2(ed, draft, 'cta', lang) || t('Abrir') }} →</span><span class="pv-c mono">+ {{ t('Contribuir') }}</span></p>
                </div>
              </div>
              <p class="mono small mut">{{ t('O cartão do hero é igual em tema claro e escuro; só o cabeçalho muda.') }}</p>
            </div>
            <form class="form" @submit.prevent="save">
              <section class="sec"><h4 class="sh mono"><b>1</b>{{ t('Texto') }} · PT / EN</h4>
                <div class="cols">
                  <fieldset v-for="L in LANGS" :key="L" class="col"><legend class="lang mono">{{ L === 'pt' ? 'Português' : 'English' }}</legend>
                    <label class="fld"><span class="lb">{{ t('Rótulo') }}<em class="pill" :class="{ hi: (draft[`kicker_${L}`] || '').length > 72 }">{{ (draft[`kicker_${L}`] || '').length }}/80</em></span><input v-model="draft[`kicker_${L}`]" maxlength="80" :placeholder="ph(ed, 'kicker', L)" /></label>
                    <label class="fld"><span class="lb">{{ t('Título') }}<em class="pill" :class="{ hi: (draft[`title_${L}`] || '').length > 144 }">{{ (draft[`title_${L}`] || '').length }}/160</em></span><input v-model="draft[`title_${L}`]" maxlength="160" :placeholder="ph(ed, 'title', L)" /></label>
                    <label class="fld"><span class="lb">{{ t('Texto') }}<em class="pill" :class="{ hi: (draft[`text_${L}`] || '').length > 288 }">{{ (draft[`text_${L}`] || '').length }}/320</em></span><textarea v-model="draft[`text_${L}`]" rows="4" maxlength="320" :placeholder="ph(ed, 'text', L)" /></label>
                  </fieldset>
                </div>
              </section>
              <section class="sec"><h4 class="sh mono"><b>2</b>{{ t('Botão') }}</h4>
                <div class="cols">
                  <label v-for="L in LANGS" :key="L" class="fld"><span class="lb">{{ t('Texto do botão') }} · {{ L.toUpperCase() }}<em class="pill">{{ (draft[`cta_${L}`] || '').length }}/40</em></span><input v-model="draft[`cta_${L}`]" maxlength="40" :placeholder="ph(ed, 'cta', L)" /></label>
                </div>
                <label class="fld"><span class="lb">{{ t('Link do botão') }}</span><input v-model.trim="draft.to_url" maxlength="500" :placeholder="ed.def?.to || '/mapa, #cidades ou https://'" :aria-invalid="!linkOk" /></label>
                <p v-if="!linkOk" class="mono small warn">{{ t('Link inválido: use /caminho, #âncora ou https://') }}</p>
                <label class="sw"><input v-model="draft.ext" type="checkbox" role="switch" /><i class="trk" /><span>{{ t('Abrir em nova aba (para links externos)') }}</span></label>
              </section>
              <section class="sec"><h4 class="sh mono"><b>2b</b>{{ t('Estilo do destaque') }}</h4>
                <div class="pick" role="radiogroup" :aria-label="t('Estilo do destaque')">
                  <button type="button" role="radio" :aria-checked="draft.layout !== 'reel'" class="pk" :class="{ on: draft.layout !== 'reel' }" @click="draft.layout = 'default'"><span class="pk-n">{{ t('Padrão') }}</span></button>
                  <button type="button" role="radio" :aria-checked="draft.layout === 'reel'" class="pk" :class="{ on: draft.layout === 'reel' }" @click="draft.layout = 'reel'"><span class="pk-n">{{ t('Reel vertical 9:16') }}</span></button>
                </div>
                <template v-if="draft.layout === 'reel'">
                  <label class="fld"><span class="lb">{{ t('Vídeo do reel (mp4, 9:16)') }}</span><input v-model.trim="draft.reel_url" maxlength="500" placeholder="https://... ou /media/..." :aria-invalid="!reelOk" /></label>
                  <p v-if="!reelOk" class="mono small warn">{{ t('Use um link https:// ou um caminho /media/') }}</p>
                  <p class="mono small">{{ t('A imagem de fundo escolhida abaixo vira o poster do vídeo (e o fundo desfocado).') }}</p>
                </template>
              </section>
              <section class="sec"><h4 class="sh mono"><b>3</b>{{ t('Imagem de fundo') }}</h4>
                <div class="pick" role="radiogroup" :aria-label="t('Imagem de fundo')">
                  <button type="button" class="pk add" :class="{ on: upOpen }" :aria-expanded="upOpen" @click="upOpen = !upOpen"><span class="pk-i plus">+</span><span class="mono">{{ t('Nova imagem') }}</span></button>
                  <button v-if="ed.def" type="button" role="radio" :aria-checked="!draft.img" class="pk" :class="{ on: !draft.img }" @click="draft.img = ''"><span class="pk-i" :style="{ backgroundImage: `url(${img(ed.def.img)})` }" /><span class="mono">{{ t('padrão') }}</span></button>
                  <div v-for="u in uploads" :key="u.id" class="pkw">
                    <button type="button" role="radio" :aria-checked="draft.img === u.id" class="pk" :class="{ on: draft.img === u.id }" :title="u.credit || ''" @click="draft.img = u.id"><span class="pk-i" :style="{ backgroundImage: `url(${u.url})` }" /><span class="mono">{{ t('enviada') }}</span></button>
                    <button type="button" class="pk-x" :aria-label="t('Remover imagem')" :title="u.used_by?.length ? t('Em uso por um destaque') : t('Remover imagem')" @click="askDel(u)">×</button>
                  </div>
                  <button v-for="n in IMGS" :key="n" type="button" role="radio" :aria-checked="draft.img === n" class="pk" :class="{ on: draft.img === n }" @click="draft.img = n"><span class="pk-i" :style="{ backgroundImage: `url(${img(n)})` }" /><span class="mono">{{ n }}</span></button>
                </div>
                <div v-if="delUp" class="updel" role="alertdialog"><p>{{ delUp.used_by?.length ? t('Esta imagem está em uso por um destaque. Troque a imagem dele antes de remover.') : t('Remover esta imagem enviada? O arquivo é apagado e a ação fica no registro.') }}</p>
                  <div><button class="btn line sm" type="button" @click="delUp = null">{{ t('Voltar') }}</button> <button v-if="!delUp.used_by?.length" class="btn sm danger" type="button" :disabled="upBusy" @click="doDelUp">{{ t('Remover') }}</button></div></div>
                <div v-if="upOpen" class="upbox">
                  <label class="drop" :class="{ has: upPrev }"><input ref="upFile" type="file" accept="image/jpeg,image/png,image/webp" @change="onFile" /><img v-if="upPrev" :src="upPrev" alt="" /><span v-else class="mono">{{ t('Escolher arquivo (JPG, PNG ou WebP)') }}</span></label>
                  <p v-if="upInfo" class="mono small mut">{{ upInfo }}</p>
                  <label class="fld"><span class="lb">{{ t('Crédito (fotógrafo / fonte)') }}<em class="pill">{{ upCredit.length }}/160</em></span><input v-model="upCredit" maxlength="160" :placeholder="t('Ex.: Foto: Nome, CC BY')" /></label>
                  <div class="cols">
                    <label class="fld"><span class="lb">{{ t('Texto alternativo') }} · PT</span><input v-model="upAltPt" maxlength="200" /></label>
                    <label class="fld"><span class="lb">{{ t('Texto alternativo') }} · EN</span><input v-model="upAltEn" maxlength="200" /></label>
                  </div>
                  <p v-if="upErr" class="mono small warn">{{ upErr }}</p>
                  <div class="upact"><button class="btn line sm" type="button" @click="upReset(true)">{{ t('Cancelar') }}</button> <button class="btn sm" type="button" :disabled="!upBlob || upBusy" @click="doUpload">{{ upBusy ? t('Enviando…') : t('Enviar e usar') }}</button></div>
                </div>
              </section>
              <section class="sec"><h4 class="sh mono"><b>4</b>{{ t('Publicação') }}</h4>
                <div class="two">
                  <label class="fld"><span class="lb">{{ t('Ordem (número)') }}</span><input v-model.number="draft.position" type="number" min="0" max="999" inputmode="numeric" :placeholder="ed.def ? String(entries.findIndex((x) => x.id === ed!.id) * 10) : '1000'" /></label>
                  <label class="sw"><input v-model="draft.hidden" type="checkbox" role="switch" /><i class="trk" /><span>{{ t('Ocultar da home') }}</span></label>
                </div>
              </section>
              <p v-if="formMsg" class="mono small warn">{{ formMsg }}</p>
            </form>
          </div>
          <footer class="dr-f">
            <span v-if="dirty" class="mono small dirty">{{ t('Alterações não salvas') }}</span>
            <button v-if="ed.saved" type="button" class="btn line danger" :disabled="busy === ed.id" @click="confirmReset = true">{{ ed.def ? t('Restaurar padrão') : t('Excluir') }}</button>
            <span class="sp" />
            <button type="button" class="btn line" @click="tryClose">{{ t('Cancelar') }}</button>
            <button type="button" class="btn" :disabled="busy === ed.id || !dirty || !linkOk" @click="save">{{ busy === ed.id ? t('Enviando…') : t('Salvar') }}</button>
          </footer>
          <div v-if="confirmReset || confirmDiscard" class="cf" role="alertdialog" aria-live="assertive">
            <p>{{ confirmReset ? (ed.def ? t('Restaurar o padrão apaga as edições deste destaque.') : t('Excluir este destaque personalizado?')) : t('Descartar as alterações não salvas?') }}</p>
            <div><button class="btn line" type="button" @click="confirmReset = confirmDiscard = false">{{ t('Voltar') }}</button> <button class="btn danger-s" type="button" @click="confirmReset ? doReset() : closeNow()">{{ confirmReset ? (ed.def ? t('Restaurar padrão') : t('Excluir')) : t('Descartar') }}</button></div>
          </div>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import type { HeroUp } from '~/composables/useImg'
import { HERO_DEFAULTS, HERO_IMAGES, heroEn, type HeroDef, type HeroRow } from '~/content/hero-defaults'
import { postExcerpt } from '~/composables/usePosts'
const { t } = useLocale()
const img = useImg()
const IMGS = HERO_IMAGES, LANGS = ['pt', 'en'] as const
type Form = { position: number | null | ''; hidden: boolean; img: string; to_url: string; ext: boolean; layout: string; reel_url: string; [k: string]: any }
type Entry = { id: string; idx: number; def?: HeroDef; f: Form; saved: boolean }
const entries = ref<Entry[]>([]), busy = ref(''), offline = ref(false), toast = ref('')
const lang = ref<'pt' | 'en'>('pt'), frame = ref<'d' | 'm'>('d')
const baseOrder = ref<string[]>([])
const say = (m: string) => { toast.value = m; setTimeout(() => { if (toast.value === m) toast.value = '' }, 3500) }
const blank = (): Form => ({ position: null, hidden: false, img: '', to_url: '', ext: false, layout: 'default', reel_url: '', kicker_pt: '', kicker_en: '', title_pt: '', title_en: '', text_pt: '', text_en: '', cta_pt: '', cta_en: '' })
const fromRow = (r: HeroRow): Form => { const b = blank(); for (const k of Object.keys(b)) { const v = (r as any)[k]; if (v !== undefined && v !== null) b[k] = v } return b }
const pos = (e: Entry) => (e.f.position === '' || e.f.position == null ? (e.def ? e.idx * 10 : 1000) : Number(e.f.position))
const sortEntries = () => entries.value.sort((a, b) => pos(a) - pos(b))
const effOf = (e: Entry, f: Form, k: string, L: 'pt' | 'en') => {
  const own = f[`${k}_${L}`] as string
  if (own) return own
  if (e.def) { const d = (e.def as any)[k] as string; return L === 'pt' ? d : heroEn(d) }
  return (f[`${k}_pt`] as string) || ''
}
const eff = (e: Entry, k: string, L: 'pt' | 'en') => effOf(e, e.f, k, L)
const eff2 = (e: Entry, f: Form, k: string, L: 'pt' | 'en') => effOf(e, f, k, L)
const ph = (e: Entry, k: string, L: 'pt' | 'en') => (e.def ? effOf(e, blank(), k, L) : '')
const imgOf = (e: Entry) => e.f.img || e.def?.img || 'sc-03'

async function load() {
  loadUploads()
  try {
    const r = await vulcanApi<{ slides: HeroRow[] }>('/admin/hero'); const by = new Map(r.slides.map((x) => [x.id, x]))
    const list: Entry[] = HERO_DEFAULTS.map((d, idx) => ({ id: d.id, idx, def: d, f: by.has(d.id) ? fromRow(by.get(d.id)!) : blank(), saved: by.has(d.id) }))
    for (const x of r.slides) if (!HERO_DEFAULTS.some((d) => d.id === x.id)) list.push({ id: x.id, idx: 100, f: fromRow(x), saved: true })
    entries.value = list; sortEntries(); baseOrder.value = entries.value.map((e) => e.id); offline.value = false
  } catch (e: any) { if (e?.response?.status === 503 || !e?.response) offline.value = true }
}
const body = (f: Form) => ({ ...f, position: f.position === null || f.position === '' ? null : Number(f.position) })
async function put(e: Entry, f: Form) { await vulcanApi('/admin/hero/' + e.id, { method: 'PUT', body: body(f) }); e.f = { ...f }; e.saved = true }

// ---- uploaded images (Supabase Storage via the Worker): list, upload (resized in the browser), remove
type Up = HeroUp & { bytes?: number; used_by?: string[] }
const uploads = ref<Up[]>([]), upOpen = ref(false), upBusy = ref(false), upErr = ref(''), upInfo = ref(''), upPrev = ref('')
const upCredit = ref(''), upAltPt = ref(''), upAltEn = ref(''), upFile = ref<HTMLInputElement>(), delUp = ref<Up | null>(null)
const upShared = useHeroUploads()
let upBlob: Blob | null = null, upW = 0, upH = 0
const syncShared = () => { upShared.value = Object.fromEntries(uploads.value.map((u) => [u.id, u])) }
async function loadUploads() { try { uploads.value = (await vulcanApi<{ images: Up[] }>('/admin/hero-images')).images || []; syncShared() } catch { /* offline or older Worker: built-ins only */ } }
function upReset(close = false) { upBlob = null; upW = upH = 0; if (upPrev.value) URL.revokeObjectURL(upPrev.value); upPrev.value = ''; upInfo.value = upErr.value = ''; upCredit.value = upAltPt.value = upAltEn.value = ''; if (upFile.value) upFile.value.value = ''; if (close) upOpen.value = false }
async function shrink(file: File): Promise<{ blob: Blob; w: number; h: number }> {
  const bmp = await createImageBitmap(file); const k = Math.min(1, 1920 / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k), c = document.createElement('canvas'); c.width = w; c.height = h
  c.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  for (const q of [0.85, 0.78, 0.7, 0.6, 0.5]) {
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/webp', q))
    if (blob && blob.type === 'image/webp' && blob.size <= 1400000) return { blob, w, h }
  }
  throw new Error('too_big')
}
async function onFile(ev: Event) {
  const f = (ev.target as HTMLInputElement).files?.[0]; upErr.value = upInfo.value = ''; upBlob = null
  if (!f) return
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { upErr.value = t('Use JPG, PNG ou WebP.'); return }
  if (f.size > 20_000_000) { upErr.value = t('Arquivo grande demais (máx. 20 MB).'); return }
  try {
    const r = await shrink(f); upBlob = r.blob; upW = r.w; upH = r.h
    if (upPrev.value) URL.revokeObjectURL(upPrev.value); upPrev.value = URL.createObjectURL(r.blob)
    upInfo.value = `${r.w}×${r.h} · ${Math.round(r.blob.size / 1024)} KB · WebP` + (r.w < 1200 ? ' · ' + t('resolução baixa para o hero') : '')
    if (r.w < 400 || r.h < 300) { upErr.value = t('Imagem pequena demais (mín. 400×300).'); upBlob = null }
  } catch { upErr.value = t('Não foi possível ler ou reduzir esta imagem.') }
}
async function doUpload() {
  if (!upBlob) return
  upBusy.value = true; upErr.value = ''
  const f = new FormData(); f.set('file', new File([upBlob], 'hero.webp', { type: 'image/webp' })); f.set('width', String(upW)); f.set('height', String(upH))
  f.set('credit', upCredit.value); f.set('alt_pt', upAltPt.value); f.set('alt_en', upAltEn.value)
  try {
    const r = await vulcanApi<{ image: Up }>('/admin/hero-images', { method: 'POST', body: f })
    uploads.value = [r.image, ...uploads.value]; syncShared(); draft.img = r.image.id; upReset(true); say(t('Imagem enviada e selecionada. Salve o destaque para publicar.'))
  } catch (e: any) { const c = e?.response?._data?.error; upErr.value = c === 'bad_type' ? t('Use JPG, PNG ou WebP.') : c === 'too_large' ? t('Imagem grande demais depois de reduzida.') : t('Não foi possível enviar a imagem.') }
  upBusy.value = false
}
const askDel = (u: Up) => { delUp.value = u }
async function doDelUp() {
  const u = delUp.value; if (!u) return
  upBusy.value = true
  try { await vulcanApi('/admin/hero-images/' + u.id, { method: 'DELETE' }); uploads.value = uploads.value.filter((x) => x.id !== u.id); syncShared(); if (draft.img === u.id) draft.img = ''; delUp.value = null; say(t('Imagem removida.')) }
  catch (e: any) { if (e?.response?.status === 409) { u.used_by = e.response._data?.used_by || ['?']; say(t('Imagem em uso por um destaque.')) } else say(t('Não foi possível remover.')) }
  upBusy.value = false
}

// ---- order: drag, arrows, and the order number
const dragId = ref(''), overId = ref('')
const orderDirty = computed(() => entries.value.map((e) => e.id).join() !== baseOrder.value.join())
function onDragStart(ev: DragEvent, id: string) { dragId.value = id; if (ev.dataTransfer) { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', id) } }
function onDrop(id: string) {
  const from = entries.value.findIndex((e) => e.id === dragId.value), to = entries.value.findIndex((e) => e.id === id)
  dragId.value = overId.value = ''
  if (from < 0 || to < 0 || from === to) return
  const [m] = entries.value.splice(from, 1); entries.value.splice(to, 0, m!)
}
function move(i: number, d: number) { const j = i + d; if (j < 0 || j >= entries.value.length) return; const a = entries.value; [a[i], a[j]] = [a[j]!, a[i]!] }
async function saveOrder() {
  busy.value = '*'
  try {
    for (const [i, e] of entries.value.entries()) {
      const p = i * 10
      if (e.f.position !== p || !e.saved) await put(e, { ...e.f, position: p })
    }
    baseOrder.value = entries.value.map((e) => e.id); say(t('Ordem salva. A home mostra a mudança em até um minuto.'))
  } catch { say(t('Não foi possível salvar.')) }
  busy.value = ''
}
async function toggleHide(e: Entry) {
  busy.value = e.id
  try { await put(e, { ...e.f, hidden: !e.f.hidden }); say(e.f.hidden ? t('Destaque oculto da home.') : t('Destaque visível na home.')) } catch { say(t('Não foi possível salvar.')) }
  busy.value = ''
}
function addCustom() { const e: Entry = { id: 'c-' + Date.now().toString(36), idx: 100, f: { ...blank(), position: entries.value.length * 10 }, saved: false }; entries.value.push(e); openEdit(e) }

// ---- dynamic selection: a published post becomes a highlight, pre-filled and editable before saving
const posts = await usePosts()
const pickPost = ref('')
const dynPosts = computed(() => posts.value.filter((p) => !entries.value.some((e) => e.id === 'post-' + p.slug.slice(0, 35))))
function addPostHighlight() {
  const p = posts.value.find((x) => x.slug === pickPost.value); if (!p) return
  const f: Form = { ...blank(), position: entries.value.length * 10 }
  f.kicker_pt = 'Do Observatório'; f.kicker_en = 'From the Observatory'
  f.title_pt = p.title_pt; f.title_en = p.title_en || ''
  f.text_pt = p.excerpt_pt || ''; f.text_en = p.excerpt_en || ''
  f.cta_pt = 'Ler o post'; f.cta_en = 'Read the post'
  f.to_url = '/post?id=' + p.slug
  const e: Entry = { id: 'post-' + p.slug.slice(0, 35), idx: 100, f, saved: false }
  entries.value.push(e); sortEntries(); pickPost.value = ''; openEdit(e)
}
function duplicate(src: Entry) {
  const f = blank()
  for (const k of ['kicker', 'title', 'text', 'cta']) for (const L of LANGS) f[`${k}_${L}`] = effOf(src, src.f, k, L)
  f.img = imgOf(src); f.to_url = src.f.to_url || src.def?.to || ''; f.ext = src.f.ext; f.title_pt = (f.title_pt || '') + ' (cópia)'; f.position = pos(src) + 5
  if (src.def?.auto) { f.title_pt = f.title_pt.replace(/^\(automático[^)]*\)\s*/, ''); f.text_pt = ''; f.text_en = ''; f.title_en = ''; f.to_url = '' }
  const e: Entry = { id: 'c-' + Date.now().toString(36), idx: 100, f, saved: false }
  entries.value.splice(entries.value.indexOf(src) + 1, 0, e); openEdit(e)
}

// ---- editor drawer
const ed = ref<Entry | null>(null), draft = reactive<Form>(blank()), snap = ref(''), formMsg = ref('')
const confirmReset = ref(false), confirmDiscard = ref(false)
const drawer = ref<HTMLElement>(), closeBtn = ref<HTMLElement>()
let opener: HTMLElement | null = null
const reelOk = computed(() => draft.layout !== 'reel' || /^(https:\/\/|\/media\/|\/videos\/)/.test(draft.reel_url || ''))
const linkOk = computed(() => !draft.to_url || /^(#|\/|https?:\/\/)/.test(draft.to_url))
const dirty = computed(() => !!ed.value && JSON.stringify(draft) !== snap.value)
async function openEdit(e: Entry) {
  opener = document.activeElement as HTMLElement; ed.value = e; formMsg.value = ''; confirmReset.value = confirmDiscard.value = false
  Object.assign(draft, blank(), e.f); snap.value = JSON.stringify(draft)
  if (!e.saved && !e.def) snap.value = '' // a brand new entry always counts as unsaved
  document.documentElement.classList.add('cm-lock'); await nextTick(); closeBtn.value?.focus()
}
function closeNow() { ed.value = null; confirmReset.value = confirmDiscard.value = false; document.documentElement.classList.remove('cm-lock'); opener?.focus?.(); if (entries.value.some((e) => !e.saved && !e.def && e.id !== ed.value?.id)) entries.value = entries.value.filter((e) => e.saved || e.def) }
function tryClose() { if (dirty.value && !(ed.value && !ed.value.saved && !ed.value.def && !draft.title_pt && !draft.title_en)) confirmDiscard.value = true; else closeNow() }
async function save() {
  const e = ed.value; if (!e || !linkOk.value || !reelOk.value) return
  formMsg.value = ''
  if (!e.def && ((!draft.title_pt && !draft.title_en) || !draft.to_url)) { formMsg.value = t('Um destaque novo precisa de título e link.'); return }
  busy.value = e.id
  try { await put(e, { ...draft }); snap.value = JSON.stringify(draft); say(t('Salvo. A home mostra a mudança em até um minuto.')); sortEntries(); baseOrder.value = entries.value.map((x) => x.id); closeNow() }
  catch (er: any) { formMsg.value = er?.response?._data?.error === 'bad_reel' ? t('Use um link https:// ou um caminho /media/') : er?.response?._data?.error === 'bad_link' ? t('Link inválido: use /caminho, #âncora ou https://') : t('Não foi possível salvar.') }
  busy.value = ''
}
async function doReset() {
  const e = ed.value; if (!e) return
  busy.value = e.id
  try {
    await vulcanApi(`/admin/hero/${e.id}/reset`, { method: 'POST', body: {} })
    if (e.def) { e.f = blank(); e.saved = false } else entries.value = entries.value.filter((x) => x.id !== e.id)
    say(e.def ? t('Padrão restaurado.') : t('Destaque excluído.')); sortEntries(); baseOrder.value = entries.value.map((x) => x.id); snap.value = JSON.stringify(draft); closeNow()
  } catch { formMsg.value = t('Não foi possível salvar.'); confirmReset.value = false }
  busy.value = ''
}
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') { e.stopPropagation(); if (confirmReset.value || confirmDiscard.value) confirmReset.value = confirmDiscard.value = false; else tryClose(); return }
  if (e.key !== 'Tab' || !drawer.value) return
  const els = [...drawer.value.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null)
  if (!els.length) return
  const first = els[0]!, last = els[els.length - 1]!
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
}
const warnUnload = (ev: BeforeUnloadEvent) => { if (dirty.value || orderDirty.value) { ev.preventDefault(); ev.returnValue = '' } }
onMounted(() => { load(); addEventListener('beforeunload', warnUnload) })
onBeforeUnmount(() => { removeEventListener('beforeunload', warnUnload); document.documentElement.classList.remove('cm-lock') })
</script>

<style scoped>
.ha { margin: 0 0 4rem; scroll-margin-top: 96px }
.ha-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem 2rem; align-items: flex-end; margin-bottom: 1.2rem }
.ha-h { margin: 0; font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 400; line-height: 1 }
.ha-lede { margin: .5rem 0 0; max-width: 46ch; color: var(--mut); font-size: .95rem }
.ha-tools { display: flex; flex-wrap: wrap; gap: .6rem; align-items: center }
.seg { display: inline-flex; border: 1px solid color-mix(in srgb, var(--ink) 20%, transparent); background: color-mix(in srgb, var(--ink) 6%, transparent); border-radius: 99px; padding: 3px }
.seg button { font: 600 11px var(--sans); letter-spacing: .08em; text-transform: uppercase; min-height: 36px; padding: 0 .85rem; border: 0; border-radius: 99px; background: none; color: var(--ink); cursor: pointer }
.seg button.on { background: var(--ink); color: var(--bg) }
.note { margin: 0 0 1rem; font-size: 12px; padding: .6rem .8rem; border-left: 3px solid var(--lava); background: color-mix(in srgb, var(--lava) 8%, transparent) } .warn { color: var(--lava) }
.grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 1.1rem }
.hcard { padding: 0; margin: 0; display: flex; flex-direction: column; background: var(--surface); border: 1px solid var(--hair); border-radius: 14px; overflow: hidden; transition: box-shadow .2s, transform .2s, border-color .2s }
.hcard:hover { box-shadow: 0 10px 28px rgba(0,0,0,.14) } .hcard.off { opacity: .6 } .hcard.over { border-color: var(--acc); box-shadow: 0 0 0 2px var(--acc) }
.thumb { position: relative; aspect-ratio: 16 / 9; background: #000 center / cover; display: flex; justify-content: space-between; align-items: flex-start; padding: .6rem }
.thumb::after { content: ''; position: absolute; inset: 0; background: linear-gradient(rgba(0,0,0,.35), transparent 40%, rgba(0,0,0,.5)) }
.num, .badges { position: relative; z-index: 1 } .num { color: #fff; font-size: 12px; letter-spacing: .1em }
.badges { display: flex; flex-wrap: wrap; gap: .3rem; justify-content: flex-end } .badges i { font-style: normal; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; background: rgba(8,7,5,.78); color: #fff; padding: .2rem .5rem; border-radius: 99px } .badges i.hid { background: var(--acc) }
.body { padding: .9rem 1rem .4rem; display: grid; gap: .3rem; flex: 1; align-content: start }
.k { margin: 0; font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--acc-t) }
.ti { margin: 0; font-size: 1.45rem; line-height: 1.05; font-weight: 400 }
.tx { margin: .1rem 0 0; font-size: .85rem; color: var(--mut); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.acts { display: grid; grid-template-columns: repeat(3, 1fr); gap: .4rem; padding: .6rem 1rem 1rem } .acts .btn { justify-content: center; padding: 0 .4rem }
.mv { position: absolute; z-index: 2; left: .6rem; bottom: .6rem; display: flex; align-items: center; gap: .3rem; background: rgba(8,7,5,.72); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); border-radius: 99px; padding: 3px 8px 3px 6px }
.grip { cursor: grab; font-size: 1.3rem; line-height: 1; color: #fff; padding: 0 .3rem; user-select: none } .grip:active { cursor: grabbing }
.ib { width: 36px; height: 36px; border-radius: 50%; border: 1px solid rgba(255,255,255,.5); background: none; color: #fff; cursor: pointer } .ib:disabled { opacity: .35; cursor: default } .ib:hover:not(:disabled) { background: #fff; color: #0b0a08 }
.btn.sm { min-height: 36px; padding: 0 .85rem; font-size: 11px }
.toast { position: fixed; left: 50%; bottom: 1.5rem; transform: translateX(-50%); z-index: 1100; background: var(--ink); color: var(--bg); padding: .75rem 1.1rem; border-radius: 99px; font-size: 12px; box-shadow: 0 8px 28px rgba(0,0,0,.3); max-width: calc(100vw - 2rem) }
.dr-wrap { position: fixed; inset: 0; z-index: 1000; background: rgba(8,7,6,.66); display: flex; justify-content: flex-end; overscroll-behavior: contain }
.dr { position: relative; width: min(1100px, 100%); height: 100dvh; background: var(--bg); color: var(--ink); display: flex; flex-direction: column; outline: none; box-shadow: -12px 0 40px rgba(0,0,0,.35); border-radius: 24px 0 0 24px }
.dr-h { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; padding: 1.1rem 1.4rem; border-bottom: 1px solid var(--hair) } .dr-h h3 { margin: .2rem 0 0; font-size: clamp(1.4rem, 3vw, 2rem); font-weight: 400; line-height: 1.05 }
.x { flex: none; width: 44px; height: 44px; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--ink) 45%, transparent); background: none; color: inherit; font-size: 1.5rem; cursor: pointer } .x:hover { background: var(--ink); color: var(--bg) }
.dr-b { flex: 1; overflow-y: auto; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: 1.6rem; padding: 1.2rem 1.4rem; align-items: start }
.pv-col { position: sticky; top: 0; display: grid; gap: .7rem }
.pv-bar { display: flex; flex-wrap: wrap; gap: .5rem; justify-content: space-between }
.pv { position: relative; aspect-ratio: 4 / 3; border-radius: 20px; overflow: hidden; background: #000; container-type: inline-size; margin-inline: auto; width: 100% } .pv.m { width: min(100%, 260px); aspect-ratio: 9 / 16 }
.pv-img { position: absolute; inset: 0; background: center / cover } .pv-shade { position: absolute; inset: 0; background: linear-gradient(rgba(0,0,0,.5), rgba(0,0,0,.08) 32%, rgba(0,0,0,.82)) }
.pv-card { position: absolute; right: 4%; bottom: 5%; width: 74%; padding: 4% 5% 4%; border-radius: 14px; background: rgba(8,7,5,.72); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,.18); border-top: 3px solid var(--acc); color: #fff }
.pv.m .pv-card { left: 5%; right: 5%; width: auto; bottom: 4%; padding: 7% }
.pv-k { margin: 0 0 .5em; font-size: clamp(6px, 2.2cqw, 9px); letter-spacing: .12em; text-transform: uppercase; color: rgba(255,255,255,.8) }
.pv-t { margin: 0 0 .3em; font-size: clamp(6px, 2.4cqw, 10px); letter-spacing: .1em; text-transform: uppercase; color: #ff8a63 }
.pv-ti { margin: 0; font-weight: 400; line-height: 1; font-size: clamp(14px, 5.6cqw, 26px) } .pv.m .pv-ti { font-size: clamp(14px, 8cqw, 24px) }
.pv-tx { margin: .5em 0 .7em; font: 400 clamp(8px, 2.7cqw, 12px)/1.3 var(--sans); color: rgba(255,255,255,.9) } .pv.m .pv-tx { font-size: clamp(8px, 4.4cqw, 12px) }
.pv-act { display: flex; flex-wrap: wrap; gap: .4em; margin: 0 } .pv-go, .pv-c { font-size: clamp(6px, 2.3cqw, 9px); letter-spacing: .1em; text-transform: uppercase; padding: .6em 1em; border-radius: 99px } .pv-go { border: 1px solid rgba(255,255,255,.7) } .pv-c { background: #d03608 }
.form { display: grid; gap: 1rem; min-width: 0 }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem } .col { display: grid; gap: .8rem; align-content: start; border: 0; padding: 0; margin: 0; min-width: 0 } 
.fld { display: grid; gap: .4rem; min-width: 0 }
.lb { display: flex; justify-content: space-between; align-items: center; gap: .5rem; font: 600 12px var(--sans); letter-spacing: .02em; color: var(--ink) }
.pill { font: 500 11px/1 var(--sans); font-style: normal; color: var(--mut); background: color-mix(in srgb, var(--ink) 8%, transparent); padding: .3rem .55rem; border-radius: 99px; font-variant-numeric: tabular-nums } .pill.hi { color: #fff; background: var(--acc) }
.fld input, .fld textarea { width: 100%; box-sizing: border-box; font: 400 15px/1.4 var(--sans); color: var(--ink); background: color-mix(in srgb, var(--ink) 4%, var(--surface)); border: 1.5px solid color-mix(in srgb, var(--ink) 16%, transparent); border-radius: 14px; padding: .75rem .95rem; min-height: 48px; transition: border-color .15s, box-shadow .15s, background .15s } .fld textarea { resize: vertical; min-height: 110px }
.fld input::placeholder, .fld textarea::placeholder { color: color-mix(in srgb, var(--ink) 38%, transparent) }
.fld input:hover, .fld textarea:hover { border-color: color-mix(in srgb, var(--ink) 32%, transparent) }
.fld input:focus, .fld textarea:focus { outline: 0; border-color: var(--acc); background: var(--surface); box-shadow: 0 0 0 4px color-mix(in srgb, var(--acc) 22%, transparent) } .fld input[aria-invalid=true] { border-color: var(--lava) }
.sec { display: grid; gap: 1rem; padding: 1.1rem; border: 1px solid var(--hair); border-radius: 20px; background: color-mix(in srgb, var(--surface) 70%, transparent); min-width: 0 }
.sh { margin: 0; display: flex; align-items: center; gap: .6rem; font: 700 12px var(--sans); letter-spacing: .1em; text-transform: uppercase } .sh b { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--acc); color: #fff; font-size: 11px }
.lang { padding: 0; margin: 0 0 .1rem; font: 600 11px var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--acc-t) }
.sw { position: relative; display: flex; gap: .8rem; align-items: center; min-height: 48px; font-size: 14px; cursor: pointer } .sw input { position: absolute; opacity: 0; width: 44px; height: 26px; margin: 0; cursor: pointer }
.trk { flex: none; width: 44px; height: 26px; border-radius: 99px; background: color-mix(in srgb, var(--ink) 22%, transparent); position: relative; transition: background .2s } .trk::after { content: ''; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.35); transition: transform .2s }
.sw input:checked + .trk { background: var(--acc) } .sw input:checked + .trk::after { transform: translateX(18px) } .sw input:focus-visible + .trk { box-shadow: 0 0 0 4px color-mix(in srgb, var(--acc) 30%, transparent) }
.two { display: grid; grid-template-columns: 9rem 1fr; gap: 1rem; align-items: end }
.pick { display: grid; grid-template-columns: repeat(auto-fill, minmax(5.4rem, 1fr)); gap: .6rem }
.pk { position: relative; display: grid; gap: .3rem; padding: 4px; border: 2px solid transparent; border-radius: 16px; background: color-mix(in srgb, var(--ink) 5%, transparent); color: var(--mut); cursor: pointer; font-size: 10px; transition: border-color .15s, transform .15s } .pk:hover { transform: translateY(-2px) } .pk .mono { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; padding-bottom: 2px }
.pk-i { display: block; aspect-ratio: 4 / 3; border-radius: 12px; background: #222 center / cover } .pk.on { border-color: var(--acc); color: var(--ink); background: color-mix(in srgb, var(--acc) 14%, transparent) } .pk.on::after { content: '✓'; position: absolute; top: 8px; right: 8px; width: 20px; height: 20px; display: grid; place-items: center; border-radius: 50%; background: var(--acc); color: #fff; font-size: 12px } .pk:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px }
.pkw { position: relative } .pkw .pk { width: 100% }
.pk-x { position: absolute; top: 8px; left: 8px; z-index: 2; width: 26px; height: 26px; border-radius: 50%; border: 0; background: rgba(8,7,5,.78); color: #fff; font-size: 16px; line-height: 1; cursor: pointer; opacity: .92 } .pk-x:hover { background: var(--acc) } .pk-x:focus-visible { outline: 2px solid var(--acc); outline-offset: 2px }
.pk.add { border: 2px dashed color-mix(in srgb, var(--ink) 30%, transparent); background: none } .pk.add.on, .pk.add:hover { border-color: var(--acc); color: var(--ink) }
.pk-i.plus { display: grid; place-items: center; font: 300 2rem var(--sans); color: var(--acc-t); background: color-mix(in srgb, var(--acc) 10%, transparent) }
.upbox { display: grid; gap: .9rem; padding: 1rem; border-radius: 16px; background: color-mix(in srgb, var(--ink) 5%, transparent); border: 1px dashed color-mix(in srgb, var(--acc) 55%, transparent) }
.drop { display: grid; place-items: center; min-height: 120px; border-radius: 14px; border: 1.5px dashed color-mix(in srgb, var(--ink) 30%, transparent); cursor: pointer; overflow: hidden; text-align: center; padding: .6rem; font-size: 12px; color: var(--mut) } .drop:hover { border-color: var(--acc) } .drop input { position: absolute; width: 1px; height: 1px; opacity: 0 } .drop:focus-within { box-shadow: 0 0 0 4px color-mix(in srgb, var(--acc) 22%, transparent) }
.drop img { display: block; max-width: 100%; max-height: 220px; border-radius: 10px } .drop.has { padding: 0; border-style: solid }
.upact { display: flex; gap: .5rem; justify-content: flex-end }
.updel { display: flex; flex-wrap: wrap; gap: .6rem 1rem; align-items: center; justify-content: space-between; padding: .8rem 1rem; border-radius: 14px; background: color-mix(in srgb, var(--acc) 12%, transparent); font-size: 13px } .updel p { margin: 0; flex: 1 1 14rem }
.dr-f { display: flex; flex-wrap: wrap; gap: .6rem; align-items: center; padding: .9rem 1.4rem; border-top: 1px solid var(--hair); background: var(--bg) } .sp { flex: 1 } .dirty { color: var(--lava) }
.danger { color: var(--lava); border-color: var(--lava) }
.cf { position: absolute; inset: auto 1.4rem 5rem 1.4rem; background: var(--ink); color: var(--bg); padding: 1rem 1.2rem; border-radius: 12px; display: flex; flex-wrap: wrap; gap: .8rem 1.2rem; align-items: center; justify-content: space-between; box-shadow: 0 10px 30px rgba(0,0,0,.4) } .cf p { margin: 0 } .cf .btn.line { color: var(--bg); border-color: var(--bg) } .danger-s { background: var(--acc); border-color: var(--acc); color: #fff }
@media (max-width: 860px) {
  .dr-b { grid-template-columns: 1fr; padding: 1rem } .pv-col { position: static } .cols { grid-template-columns: 1fr } .dr-h, .dr-f { padding-inline: 1rem } .cf { inset-inline: 1rem }
  .two { grid-template-columns: 1fr } .dr { width: 100%; border-radius: 22px 22px 0 0 } .sec { padding: .9rem; border-radius: 18px }
}
.dyn { margin: 0 0 1.4rem; padding: 1rem 1.2rem; border: 1px dashed color-mix(in srgb, var(--acc) 55%, transparent); border-radius: 16px; display: grid; gap: .5rem }
.dyn-h { margin: 0; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--acc-t) }
.dyn-p { margin: 0; font-size: 13px; color: var(--mut) }
.dyn-row { display: flex; flex-wrap: wrap; gap: .6rem; align-items: center }
.dyn-row select { min-height: 40px; max-width: 100%; padding: 0 .8rem; border-radius: 10px; border: 1px solid var(--hair); background: var(--bg); color: var(--ink); font: inherit }
</style>
