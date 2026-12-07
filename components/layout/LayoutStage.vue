<template>
  <div class="ls" :class="[`bp-${bp}`, { editing }]" :key="replay" data-layout-stage>
    <template v-for="e in sorted" :key="e.id">
      <div v-if="show(e)" class="le" :class="[`t-${e.type}`, anim(e), { live: live(e) }]" :data-el="e.id" :style="style(e)">
        <template v-if="e.type === 'text'"><p class="le-tx" :style="txt(e)">{{ lang === 'en' ? e.props.text_en || e.props.text_pt : e.props.text_pt || e.props.text_en }}</p></template>
        <template v-else-if="e.type === 'button'">
          <component :is="editing || !e.props.href ? 'span' : 'a'" class="le-btn" :style="txt(e)" v-bind="linkAttrs(e)">{{ lang === 'en' ? e.props.text_en || e.props.text_pt : e.props.text_pt || e.props.text_en }}</component>
        </template>
        <template v-else-if="e.type === 'image' || e.type === 'gif'">
          <component :is="linkable(e) ? 'a' : 'div'" class="le-fill" v-bind="linkable(e) ? linkAttrs(e) : {}">
            <img v-if="src(e)" :src="src(e)" :alt="(lang === 'en' ? e.props.alt_en || e.props.alt_pt : e.props.alt_pt || e.props.alt_en) || ''" :style="{ objectFit: e.props.fit || 'cover', borderRadius: radius(e) }" loading="lazy" decoding="async" draggable="false" />
            <span v-else class="le-empty">{{ e.type === 'gif' ? 'GIF' : 'Imagem' }}</span>
          </component>
        </template>
        <template v-else-if="e.type === 'svg'"><img v-if="svgData(e.props.svg)" class="le-svg" :src="svgData(e.props.svg)" :alt="e.props.alt_pt || ''" draggable="false" /><span v-else class="le-empty">SVG</span></template>
        <template v-else-if="e.type === 'video'">
          <video v-if="vsrc(e) && !editing" :src="vsrc(e)" :poster="e.props.poster ? res(e.props.poster) : undefined" :autoplay="e.props.autoplay !== false" :loop="e.props.loop !== false" muted playsinline preload="metadata" :controls="e.props.controls === true" :style="{ objectFit: e.props.fit || 'cover', borderRadius: radius(e) }" />
          <span v-else class="le-empty">{{ vsrc(e) ? 'Vídeo (pausado no editor)' : 'Vídeo' }}</span>
        </template>
        <template v-else-if="e.type === 'shape'"><div class="le-shape" :class="`s-${e.props.shape || 'rect'}`" :style="shape(e)" /></template>
        <template v-else-if="e.type === 'embed'">
          <iframe v-if="embedUrl(e.props.src) && !editing" :src="embedUrl(e.props.src)" :title="e.props.title || 'Conteúdo incorporado'" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups" referrerpolicy="no-referrer" loading="lazy" allow="fullscreen; picture-in-picture" />
          <span v-else class="le-empty">{{ embedUrl(e.props.src) ? 'Incorporação' : 'Incorporação (link não permitido ou vazio)' }}</span>
        </template>
        <template v-else-if="e.type === 'html'">
          <iframe v-if="e.props.html" :srcdoc="sandboxDoc(e.props.html)" :sandbox="SANDBOX_ATTR" referrerpolicy="no-referrer" loading="lazy" title="Bloco HTML isolado" csp="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src https: data:; media-src https:; connect-src 'none'; form-action 'none'" tabindex="-1" />
          <span v-else class="le-empty">HTML</span>
        </template>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { PALETTE, FONT_CSS, boxOf, resolveSrc, svgData, sandboxDoc, SANDBOX_ATTR, safeUrl, embedUrl, type LayoutDoc, type LayoutEl, type Bp } from '~/composables/layoutDoc'
const props = withDefaults(defineProps<{ doc?: LayoutDoc | null; bp?: Bp | 'auto'; lang?: 'pt' | 'en'; editing?: boolean; replay?: number }>(), { bp: 'auto', lang: 'pt', editing: false, replay: 0 })
const imgFn = useImg(); const cfg = useRuntimeConfig(); const apiBase = useApiBase()
const res = (v: string) => resolveSrc(v, { img: imgFn, api: apiBase, site: cfg.app.baseURL })
const sorted = computed(() => [...(props.doc?.els || [])].sort((a, b) => a.z - b.z))
const show = (e: LayoutEl) => props.editing || !(props.bp === 'auto' ? false : boxOf(e, props.bp).hide)
const src = (e: LayoutEl) => res(String(e.props.src || ''))
const vsrc = (e: LayoutEl) => { const s = safeUrl(e.props.src); return /^https:/.test(s) ? s : s.startsWith('/') ? res(s) : '' }
const linkable = (e: LayoutEl) => !props.editing && !!safeUrl(e.props.href, { allowHash: true })
const live = (e: LayoutEl) => !props.editing && (e.type === 'html' || e.type === 'embed' || e.type === 'video' || linkable(e) || e.type === 'button')
const linkAttrs = (e: LayoutEl) => props.editing ? {} : { href: safeUrl(e.props.href, { allowHash: true }) || undefined, ...(e.props.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {}) }
const anim = (e: LayoutEl) => (props.editing ? '' : e.props.anim && e.props.anim !== 'none' ? `an-${e.props.anim}` : '')
const radius = (e: LayoutEl) => `${Math.max(0, Math.min(100, Number(e.props.radius) || 0))}${e.props.radius >= 99 ? 'px' : 'px'}`
const col = (k: string) => PALETTE[k]?.css || '#fff'
function style(e: LayoutEl) {
  const d = boxOf(e, 'd'), m = e.m || e.d
  const set = (p: string, b: typeof d) => ({ [`--${p}x`]: b.x + '%', [`--${p}y`]: b.y + '%', [`--${p}w`]: b.w + '%', [`--${p}h`]: b.h + '%', [`--${p}r`]: b.r + 'deg', [`--${p}fs`]: String(b.fs), [`--${p}n`]: b.hide ? 'none' : 'block' })
  return { ...set('d', d), ...set('m', m), zIndex: String(e.z + 10), opacity: String(e.props.opacity ?? 1), animationDelay: (e.props.delay || 0) + 's' }
}
function txt(e: LayoutEl) {
  const p = e.props
  return { fontFamily: FONT_CSS[p.font] || FONT_CSS.sans, fontWeight: String(p.weight || 400), textAlign: p.align || 'left', color: col(p.color || 'ink'), background: p.bg && p.bg !== 'none' ? col(p.bg) : undefined, borderRadius: p.radius ? p.radius + 'px' : undefined, textTransform: p.upper ? 'uppercase' : 'none', lineHeight: String(p.lh || 1.2), letterSpacing: (p.ls || 0) + 'em', border: p.border ? `1px solid ${col(p.color || 'ink')}` : undefined } as Record<string, string | undefined>
}
function shape(e: LayoutEl) {
  const p = e.props
  return { background: col(p.bg && p.bg !== 'none' ? p.bg : 'lava'), borderRadius: p.shape === 'circle' ? '50%' : p.shape === 'round' ? (p.radius || 24) + 'px' : '0', height: p.shape === 'line' ? '2px' : '100%', border: p.border ? `1px solid ${col(p.color || 'ink')}` : undefined } as Record<string, string | undefined>
}
</script>

<style scoped>
.ls { position:absolute; inset:0; container:lay / size; pointer-events:none; overflow:hidden; --bp:0 }
.le { position:absolute; left:var(--dx); top:var(--dy); width:var(--dw); height:var(--dh); transform:rotate(var(--dr)); display:var(--dn,block); box-sizing:border-box; font-size:calc(var(--dfs) * 1cqw) }
.le { display:var(--dn) }
.bp-m .le { left:var(--mx); top:var(--my); width:var(--mw); height:var(--mh); transform:rotate(var(--mr)); font-size:calc(var(--mfs) * 1cqw); display:var(--mn) }
.bp-d .le { display:var(--dn) }
.bp-auto .le { display:var(--dn) }
@container lay (max-width: 800px) { .bp-auto .le { left:var(--mx); top:var(--my); width:var(--mw); height:var(--mh); transform:rotate(var(--mr)); font-size:calc(var(--mfs) * 1cqw); display:var(--mn) } }
.editing .le { display:block !important }
.le.live { pointer-events:auto }
.le > * { width:100%; height:100%; box-sizing:border-box; margin:0 }
.le-tx { height:auto; min-height:100%; white-space:pre-wrap; overflow-wrap:anywhere; font-size:inherit }
.le-btn { display:flex; align-items:center; justify-content:center; width:100%; height:100%; text-decoration:none; padding:0 .8em; cursor:pointer; font-size:inherit; white-space:nowrap }
.le-fill { display:block; width:100%; height:100%; overflow:hidden } .le-fill img, .le video, .le-svg { width:100%; height:100%; display:block }
.le-svg { object-fit:contain } .le iframe { width:100%; height:100%; border:0; background:transparent; display:block; color-scheme:normal }
.le-shape { width:100%; position:relative; top:0 } .le-shape.s-line { top:50% }
.le-empty { display:grid; place-items:center; width:100%; height:100%; border:1px dashed rgba(255,255,255,.55); color:rgba(255,255,255,.8); font:500 0.8125rem var(--sans); letter-spacing:.1em; text-transform:uppercase; text-align:center; padding:4px }
@keyframes lf { from { opacity:0 } } @keyframes lr { from { opacity:0; translate:0 24px } } @keyframes lz { from { opacity:0; scale:.9 } } @keyframes ls2 { from { opacity:0; translate:-40px 0 } }
.an-fade { animation:lf .9s var(--ease) both } .an-rise { animation:lr .9s var(--ease) both } .an-zoom { animation:lz .9s var(--ease) both } .an-slide { animation:ls2 .9s var(--ease) both }
@media (prefers-reduced-motion: reduce) { .an-fade, .an-rise, .an-zoom, .an-slide { animation:none } }
</style>
