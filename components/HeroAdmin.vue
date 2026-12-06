<template>
  <div class="ha">
    <p class="mono small mut">{{ t('Destaques da Região no topo da home. Campo vazio mantém o texto padrão do site. Português e inglês são editados separadamente; se o inglês ficar vazio, o site usa o texto padrão em inglês.') }}</p>
    <p v-if="offline" class="mono warn">{{ t('Painel indisponível no momento (API fora do ar). Tente de novo em instantes.') }}</p>
    <ul class="hl">
      <li v-for="e in entries" :key="e.id" :class="{ off: e.f.hidden }">
        <div class="hl-h">
          <b class="display">{{ e.def ? t(e.def.label) : (e.f.title_pt || t('Novo destaque')) }}</b>
          <span class="mono small mut">{{ e.id }}<template v-if="e.def?.auto"> · {{ t('automático') }}</template><template v-if="e.saved"> · {{ t('editado') }}</template></span>
          <label class="mono small chk"><input v-model="e.f.hidden" type="checkbox" /> {{ t('ocultar') }}</label>
        </div>
        <div class="grid">
          <label class="fld"><span class="mono">{{ t('Ordem') }}</span><input v-model.number="e.f.position" type="number" min="0" max="999" inputmode="numeric" :placeholder="e.def ? String(e.idx * 10) : '1000'" /></label>
          <label class="fld"><span class="mono">{{ t('Imagem') }}</span>
            <select v-model="e.f.img"><option value="">{{ e.def ? e.def.img + ' (' + t('padrão') + ')' : t('escolher') }}</option><option v-for="i in IMGS" :key="i" :value="i">{{ i }}</option></select>
          </label>
          <label class="fld wide"><span class="mono">{{ t('Link') }}</span><input v-model.trim="e.f.to_url" :placeholder="e.def?.to || '/mapa, #cidades ou https://'" maxlength="500" /></label>
          <label class="mono small chk"><input v-model="e.f.ext" type="checkbox" /> {{ t('abrir em nova aba') }}</label>
        </div>
        <div class="cols">
          <div v-for="L in LANGS" :key="L" class="col">
            <p class="mono small lang">{{ L === 'pt' ? 'Português' : 'English' }}</p>
            <label class="fld"><span class="mono">{{ t('Rótulo') }}</span><input v-model.trim="e.f[`kicker_${L}`]" maxlength="80" :placeholder="ph(e, 'kicker', L)" /></label>
            <label class="fld"><span class="mono">{{ t('Título') }}</span><input v-model.trim="e.f[`title_${L}`]" maxlength="160" :placeholder="ph(e, 'title', L)" /></label>
            <label class="fld"><span class="mono">{{ t('Texto') }}</span><textarea v-model.trim="e.f[`text_${L}`]" rows="3" maxlength="320" :placeholder="ph(e, 'text', L)" /></label>
            <label class="fld"><span class="mono">{{ t('Botão') }}</span><input v-model.trim="e.f[`cta_${L}`]" maxlength="40" :placeholder="ph(e, 'cta', L)" /></label>
          </div>
        </div>
        <div class="acts">
          <button class="btn" type="button" :disabled="busy === e.id" @click="save(e)">{{ t('Salvar') }}</button>
          <button v-if="e.saved" class="btn line" type="button" :disabled="busy === e.id" @click="reset(e)">{{ e.def ? t('Restaurar padrão') : t('Remover') }}</button>
          <span v-if="e.msg" class="mono small" :class="e.ok ? 'ok-t' : 'warn'">{{ e.msg }}</span>
        </div>
      </li>
    </ul>
    <button class="btn line" type="button" @click="addCustom">{{ t('Adicionar destaque') }}</button>
  </div>
</template>

<script setup lang="ts">
import { HERO_DEFAULTS, HERO_IMAGES, heroEn, type HeroDef, type HeroRow } from '~/content/hero-defaults'
const { t } = useLocale()
const IMGS = HERO_IMAGES, LANGS = ['pt', 'en'] as const
type Form = { position: number | null; hidden: boolean; img: string; to_url: string; ext: boolean; [k: string]: any }
type Entry = { id: string; idx: number; def?: HeroDef; f: Form; saved: boolean; msg: string; ok: boolean }
const entries = ref<Entry[]>([]), busy = ref(''), offline = ref(false)
const blank = (): Form => ({ position: null, hidden: false, img: '', to_url: '', ext: false, kicker_pt: '', kicker_en: '', title_pt: '', title_en: '', text_pt: '', text_en: '', cta_pt: '', cta_en: '' })
const fromRow = (r: HeroRow): Form => ({ ...blank(), ...Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? (typeof blank()[k] === 'boolean' ? false : '')])), position: r.position ?? null, img: r.img || '' })
function ph(e: Entry, k: string, L: 'pt' | 'en') { const d = e.def; if (!d) return ''; const pt = (d as any)[k] as string; return L === 'pt' ? pt : heroEn(pt) }
async function load() {
  try {
    const r = await vulcanApi<{ slides: HeroRow[] }>('/admin/hero'); const by = new Map(r.slides.map((x) => [x.id, x]))
    const list: Entry[] = HERO_DEFAULTS.map((d, idx) => ({ id: d.id, idx, def: d, f: by.has(d.id) ? fromRow(by.get(d.id)!) : blank(), saved: by.has(d.id), msg: '', ok: false }))
    for (const x of r.slides) if (!HERO_DEFAULTS.some((d) => d.id === x.id)) list.push({ id: x.id, idx: 100, f: fromRow(x), saved: true, msg: '', ok: false })
    entries.value = list
  } catch (e: any) { if (e?.response?.status === 503 || !e?.response) offline.value = true }
}
const addCustom = () => { const id = 'c-' + Date.now().toString(36); entries.value.push({ id, idx: 100, f: blank(), saved: false, msg: '', ok: false }) }
async function save(e: Entry) {
  e.msg = ''
  if (!e.def && (!e.f.title_pt && !e.f.title_en || !e.f.to_url)) { e.msg = t('Um destaque novo precisa de título e link.'); e.ok = false; return }
  busy.value = e.id
  try {
    const body = { ...e.f, position: e.f.position === null || (e.f.position as any) === '' ? null : e.f.position }
    await vulcanApi('/admin/hero/' + e.id, { method: 'PUT', body }); e.saved = true; e.ok = true; e.msg = t('Salvo. A home mostra a mudança em até um minuto.')
  } catch (er: any) { e.ok = false; e.msg = er?.response?._data?.error === 'bad_link' ? t('Link inválido: use /caminho, #âncora ou https://') : t('Não foi possível salvar.') }
  busy.value = ''
}
async function reset(e: Entry) {
  busy.value = e.id
  try {
    await vulcanApi(`/admin/hero/${e.id}/reset`, { method: 'POST', body: {} })
    if (e.def) { e.f = blank(); e.saved = false; e.ok = true; e.msg = t('Padrão restaurado.') } else entries.value = entries.value.filter((x) => x.id !== e.id)
  } catch { e.ok = false; e.msg = t('Não foi possível salvar.') }
  busy.value = ''
}
onMounted(load)
</script>

<style scoped>
.hl { list-style: none; padding: 0; margin: 1rem 0; display: grid; gap: 1.2rem }
.hl li { border: 2px solid var(--edge); padding: 1rem; background: var(--surface) } .hl li.off { opacity: .6 }
.hl-h { display: flex; flex-wrap: wrap; gap: .6rem 1rem; align-items: baseline; margin-bottom: .8rem } .hl-h b { font-size: 1.3rem; font-weight: 400 }
.grid { display: grid; grid-template-columns: 8rem minmax(10rem, 14rem) 1fr; gap: .7rem; align-items: end; margin-bottom: .8rem } .grid .wide { grid-column: span 1 }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem } .col { display: grid; gap: .6rem; align-content: start; min-width: 0 } .lang { margin: 0; font-weight: 700; text-transform: uppercase; letter-spacing: .08em }
.fld { display: grid; gap: .3rem; min-width: 0 } .fld .mono { font-size: 11px; text-transform: uppercase; letter-spacing: .06em }
.fld input, .fld select, .fld textarea { width: 100%; box-sizing: border-box; font: inherit; font-size: 14px; color: var(--ink); background: var(--bg); border: 2px solid var(--edge); padding: .5rem .6rem; border-radius: 0; min-height: 44px }
.chk { display: inline-flex; gap: .4rem; align-items: center; min-height: 44px } .chk input { width: 18px; height: 18px }
.acts { display: flex; flex-wrap: wrap; gap: .6rem; align-items: center; margin-top: .8rem }
.warn { color: var(--lava) } .ok-t { color: var(--accent-2) }
@media (max-width: 760px) { .grid, .cols { grid-template-columns: 1fr } }
</style>
