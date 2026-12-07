<template>
  <MoreList :tag="tag" :n="n" :step="step" :lazy="lazy" :class="['gl', 'gl-' + variant]"><slot /></MoreList>
</template>
<script setup lang="ts">
// Frozen-ice glass list. One blurred panel per list (a single backdrop-filter layer, not one per row), rows are plain
// hairline-separated grid items, so it stays cheap on mobile. Rows may hold: a link, .mono meta, .mp-sub text, <b> label.
// Variants: "panel" (glass container only, rows keep the caller's own layout), "rows" (default, vertical rows) and "tiles" (auto-fit grid of rows, for short items such as places to stay).
withDefaults(defineProps<{ tag?: string; n?: number; step?: number; lazy?: boolean; variant?: 'rows' | 'tiles' | 'panel' }>(), { tag: 'ul', n: 5, step: 0, lazy: false, variant: 'rows' })
</script>
<style>
ul.gl.gl, ol.gl.gl, div.gl.gl { --gl-ice: 168, 214, 255; list-style: none; margin: 1rem 0; padding: .35rem .35rem; max-width: 80ch; display: grid; gap: 0; position: relative; isolation: isolate; contain: layout paint;
  border-radius: 18px; border: 1px solid rgba(var(--gl-ice), .22);
  background: linear-gradient(150deg, rgba(var(--gl-ice), .12), rgba(var(--gl-ice), .03) 42%, rgba(255, 255, 255, .02)), rgba(8, 12, 18, .55);
  -webkit-backdrop-filter: blur(14px) saturate(1.25); backdrop-filter: blur(14px) saturate(1.25);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .16), inset 0 0 0 1px rgba(255, 255, 255, .03), 0 14px 34px rgba(0, 0, 0, .35); color: #eef4fb }
html.light ul.gl.gl, html:not(.dark) ul.gl.gl, html.light ol.gl.gl, html:not(.dark) ol.gl.gl { background: linear-gradient(150deg, rgba(120, 175, 235, .22), rgba(255, 255, 255, .45)), rgba(255, 255, 255, .5); border-color: rgba(60, 110, 170, .28); color: var(--ink); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .8), 0 10px 26px rgba(40, 70, 110, .12) }
.gl.gl:not(.gl-panel) > li { display: grid; gap: .15rem; padding: .7rem .95rem; border: 0; border-top: 1px solid rgba(var(--gl-ice), .16); border-radius: 0; transition: background-color .18s ease }
.gl.gl:not(.gl-panel) > li:first-child { border-top-color: transparent }
.gl.gl:not(.gl-panel) > li:hover, .gl.gl > li:focus-within { background: rgba(var(--gl-ice), .1) }
.gl.gl:not(.gl-panel) > li > a { color: inherit; text-decoration: none; display: inline-flex; align-items: center; gap: .45rem; padding: .35rem 0; justify-self: start; font-weight: 500; overflow-wrap: anywhere }
.gl.gl:not(.gl-panel) > li > a::after { content:''; display:inline-block; width:.62em; height:.62em; margin-left:.32em; background:currentColor; -webkit-mask:url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>') center/contain no-repeat; mask:url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>') center/contain no-repeat; opacity:.55; transition:transform .18s ease, opacity .18s ease }
.gl.gl:not(.gl-panel) > li > a:hover { color: rgb(var(--gl-ice)) } .gl.gl > li > a:hover::after { opacity: 1; transform: translate(2px, -2px) }
html.light .gl.gl > li > a:hover, html:not(.dark) .gl.gl > li > a:hover { color: var(--acc-t) }
.gl.gl:not(.gl-panel) > li:has(a:focus-visible) { outline: 2px solid var(--acc); outline-offset: -2px }
.gl.gl:not(.gl-panel) > li .mono { font-size: .7rem; letter-spacing: .06em; opacity: .72 } .gl.gl > li .mp-sub { opacity: .8 }
.gl.gl:not(.gl-panel) > li > b { font-weight: 600 }
.gl-tiles.gl.gl { grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: .3rem; max-width: none }
.gl-tiles.gl.gl > li, .gl-tiles.gl.gl > li:first-child { border: 1px solid rgba(var(--gl-ice), .14); align-content: start }
ul.gl-panel.gl.gl, ol.gl-panel.gl.gl { max-width: none; padding: .25rem 1rem }
.gl-panel.gl.gl > li { border-top-color: rgba(var(--gl-ice), .16) } .gl-panel.gl.gl > li:first-child { border-top-color: transparent }
.gl-panel.gl.gl a:not(.cb) { color: inherit } .gl-panel.gl.gl .mut { color: inherit; opacity: .7 }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { ul.gl.gl, ol.gl.gl { background: rgba(14, 20, 30, .92) } }
@media (prefers-reduced-motion: reduce) { .gl.gl > li, .gl.gl > li > a::after { transition: none } }
@media (prefers-reduced-transparency: reduce) { ul.gl.gl, ol.gl.gl { backdrop-filter: none; -webkit-backdrop-filter: none; background: rgba(14, 20, 30, .95) } }
</style>
