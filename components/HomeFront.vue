<template>
  <div class="front">
    <section v-if="!archiveOnly" class="mast" aria-labelledby="home-title">
      <div class="mast-copy">
        <p class="micro mast-k"><i aria-hidden="true" /> {{ en ? 'Alkaline Plateau · MG / SP' : 'Planalto Alcalino · MG / SP' }}</p>
        <h1 id="home-title"><span>{{ en ? 'Volcano' : 'Observatório' }}</span> <em>{{ en ? 'Observatory' : 'do Vulcão' }}</em></h1>
        <p class="mast-desc">{{ en ? 'One caldera, thirteen cities, and the water that flows from it. Public evidence to defend the territory.' : 'Uma caldeira, treze cidades e a água que sai dela. Evidência pública para defender o território.' }}</p>
        <nav class="mast-nav" :aria-label="en ? 'Start exploring' : 'Comece por aqui'">
          <NuxtLink class="mast-btn mast-primary" to="/mapa">{{ en ? 'Explore the map' : 'Explorar o mapa' }}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg></NuxtLink>
          <a class="mast-btn" href="#arquivo">{{ en ? 'Browse the archive' : 'Ver arquivo' }}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v13m-5-5 5 5 5-5"/></svg></a>
        </nav>
      </div>
      <div class="mast-plate">
        <div class="plate-photo" aria-hidden="true"><img :src="img('sc-01')" alt="" width="960" height="540" fetchpriority="high" decoding="async" /></div>
        <div class="plate-relief" aria-hidden="true"><img :src="img('fig-dem-3d')" alt="" width="936" height="414" decoding="async" /></div>
        <div class="plate-corner micro" aria-hidden="true"><span>21°47′S</span><span>46°33′{{ en ? 'W' : 'O' }}</span></div>
        <svg class="plate-mark" viewBox="0 0 54 54" fill="none" aria-hidden="true"><circle cx="27" cy="27" r="18"/><circle cx="27" cy="27" r="7"/><path d="M0 27h17m20 0h17M27 0v17m0 20v17"/></svg>
        <div class="plate-wolf"><FaunaSil id="lobo" /></div>
        <p class="micro plate-caption">{{ en ? 'Plate 01 · Terrain: Grohmann et al. (2007)' : 'Prancha 01 · Relevo: Grohmann et al. (2007)' }}</p>
      </div>
    </section>

    <section id="arquivo" class="archive" aria-labelledby="archive-title">
      <div class="archive-head">
        <div><p class="micro archive-k"><i aria-hidden="true" /> {{ en ? 'Territory in the record' : 'Território em registro' }}</p><h2 id="archive-title">{{ en ? 'Field' : 'Arquivo' }} <em>{{ en ? 'archive' : 'de campo' }}</em></h2></div>
        <NuxtLink class="archive-all" to="/videos/">{{ en ? 'All videos' : 'Todos os vídeos' }}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg></NuxtLink>
      </div>
      <div class="archive-grid">
        <NuxtLink class="archive-lead" to="/videos/prata-ativa/">
          <img :src="img('sc-04')" alt="" width="960" height="540" loading="lazy" decoding="async" />
          <div class="archive-text"><span class="micro"><b>01</b> {{ en ? 'Documentary archive' : 'Arquivo documental' }}</span><strong>Prata Ativa</strong><span>{{ en ? 'Browse the collection' : 'Ver a coleção' }}</span></div>
          <svg class="archive-arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg>
        </NuxtLink>
        <NuxtLink class="archive-lead archive-almg" to="/videos/almg/">
          <img :src="img('/reels/thumbs/almg-2025-11-18-reel-03.webp')" alt="" width="480" height="854" loading="lazy" decoding="async" />
          <div class="archive-text"><span class="micro"><b>02</b> {{ en ? 'Public hearings' : 'Audiência pública' }}</span><strong>ALMG</strong><span>{{ en ? 'Browse the collection' : 'Ver a coleção' }}</span></div>
          <svg class="archive-arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg>
        </NuxtLink>
        <div class="archive-side">
          <NuxtLink class="archive-index" to="/jornal"><span class="micro"><b>03</b> {{ en ? 'Local editions' : 'Edições locais' }}</span><strong>{{ en ? 'The newspaper' : 'Jornal do Vulcão' }}</strong><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg></NuxtLink>
          <NuxtLink class="archive-index" to="/explorar"><span class="micro"><b>04</b> {{ en ? 'Public sources' : 'Fontes públicas' }}</span><strong>{{ en ? 'Data and layers' : 'Dados e camadas' }}</strong><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg></NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
defineProps<{ archiveOnly?: boolean }>()
const { locale } = useLocale()
const en = computed(() => locale.value === 'en')
const img = useImg()
</script>

<style scoped>
.front{--front-marg:clamp(16px,5vw,76px);--rust:#ff693f;--soft:#c6bcb3;--grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='176' height='176'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.76' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.14'/%3E%3C/svg%3E");background:#000;color:#f7efe7;padding-inline:var(--front-marg);isolation:isolate;position:relative}
.front::before{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 83% 20%,#34180f 0%,#000 58%);opacity:.62;pointer-events:none}
.micro{font:650 .65rem/1.32 var(--sans);letter-spacing:.15em;text-transform:uppercase;margin:0;overflow-wrap:anywhere}
.mast{display:grid;grid-template-columns:minmax(0,1fr);gap:1.2rem;max-width:1510px;margin-inline:auto;padding-top:clamp(90px,13vw,130px);padding-bottom:clamp(31px,4.1vw,60px);position:relative}
.mast-copy{z-index:2;align-self:center;min-width:0}
.mast-k,.archive-k{display:flex;align-items:center;gap:.5rem;color:var(--rust)}
.mast-k i,.archive-k i{width:8px;height:8px;background:currentColor;transform:rotate(45deg);flex:none}
.mast h1{font:400 clamp(2.45rem,11vw,5.1rem)/.82 var(--serif);letter-spacing:-.058em;margin:.21em 0 .28em;overflow-wrap:anywhere}
.mast h1 span,.mast h1 em{display:block}.mast h1 em{color:#ff784f}
.mast-desc{font:400 clamp(.86rem,1.4vw,1.07rem)/1.43 var(--sans);color:#e4d9d0;max-width:31ch;margin:0 0 1.06rem}
.mast-nav{display:flex;flex-wrap:wrap;gap:8px}
.mast-btn{min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:.44em .77em;border:1px solid #685951;background:#0d0b0a;color:#f7efe7;border-radius:99px;text-decoration:none;font-size:.7rem;font-weight:680;line-height:1.15;text-align:center;max-width:100%;overflow-wrap:anywhere}
.mast-btn svg,.archive svg{fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;width:18px;height:18px;flex:none}
.mast-primary{background:#ff693f;color:#180700;border-color:#ff693f}.mast-btn:hover,.mast-btn:focus-visible{background:#f8e8d5;color:#190904;border-color:#f8e8d5}
.mast-plate{min-width:0;align-self:center;position:relative;aspect-ratio:1.53;border-radius:24px;isolation:isolate}
.plate-photo,.plate-relief{position:absolute;overflow:hidden;inset:0;border-radius:24px;pointer-events:none}
.plate-photo{background:#711f0e;box-shadow:0 0 45px #50100760;clip-path:polygon(1% 7%,22% 5%,32% 3%,49% 5%,53% 3%,80% 4%,100% 0,99% 89%,91% 90%,81% 93%,59% 93%,55% 97%,23% 96%,16% 99%,0 96%)}
.plate-photo img,.plate-relief img{width:100%;height:100%;object-fit:cover}.plate-photo img{filter:grayscale(1) contrast(1.22);mix-blend-mode:luminosity;object-position:center 56%}
.plate-photo::after,.plate-relief::after{content:'';position:absolute;inset:0;background:var(--grain),linear-gradient(140deg,#ff71352e,transparent 55%,#0008);mix-blend-mode:soft-light}
.plate-relief{inset:41% -1% 2% 32%;border-radius:5px;background:#efa17b;clip-path:polygon(3% 8%,26% 4%,43% 0,72% 5%,97% 0,100% 20%,97% 100%,61% 97%,26% 100%,0 93%);transform:rotate(-6deg)}
.plate-relief img{mix-blend-mode:multiply;filter:contrast(1.12);opacity:.9;object-fit:cover;object-position:left 46%}
.plate-corner{display:grid;position:absolute;top:10%;right:5%;background:#140d09ec;color:#ff9978;padding:8px 10px;border-radius:6px;letter-spacing:.09em;font-size:.58rem}
.plate-mark{position:absolute;bottom:26%;right:10%;width:12%;stroke:#fff3e5;opacity:.85;pointer-events:none}
.plate-wolf{position:absolute;bottom:13%;left:8%;color:#ffe2bb;z-index:2;filter:drop-shadow(0 3px 5px #000)}
.plate-wolf :deep(.fs){margin:0;left:0;transform:none}.plate-wolf :deep(.fs-b){min-width:52px;min-height:52px;opacity:1}.plate-wolf :deep(.fs-i){width:clamp(48px,12vw,94px)}
.plate-caption{position:absolute;bottom:0;left:3%;max-width:94%;padding:.4em .64em;background:#0d0a08;color:#f3d1bc;border:1px solid #674635;border-radius:5px;font-size:.53rem;letter-spacing:.09em}
.archive{max-width:1510px;margin-inline:auto;padding:0 0 clamp(34px,4vw,68px);scroll-margin-top:124px}
.archive-head{display:flex;align-items:end;justify-content:space-between;flex-wrap:wrap;gap:.4rem 1rem;margin-bottom:clamp(13px,2vw,24px);border-bottom:1px solid #36261f;padding-bottom:clamp(10px,1.5vw,18px)}
.archive h2{font:400 clamp(2.2rem,5.9vw,4.5rem)/.9 var(--serif);letter-spacing:-.038em;margin:.19em 0 .04em;overflow-wrap:anywhere}.archive h2 em{color:#ff784f}
.archive-all{color:#eee1d8;min-height:44px;display:inline-flex;align-items:center;gap:.36rem;font-size:.71rem;text-decoration:none;white-space:normal}.archive-all:hover{text-decoration:underline;text-underline-offset:.2em}
.archive-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}.archive-lead,.archive-side{min-width:0}
.archive-lead{display:grid;min-height:clamp(160px,25vw,315px);align-items:end;position:relative;overflow:hidden;isolation:isolate;border-radius:18px;border:1px solid #483528;color:#fff5eb;text-decoration:none;background:#1c110d}
.archive-lead::after{content:'';position:absolute;z-index:-1;inset:0;background:linear-gradient(0deg,#100906f7,#180b0799 46%,transparent 90%),var(--grain);pointer-events:none}
.archive-lead img{position:absolute;inset:0;z-index:-2;width:100%;height:100%;object-fit:cover;object-position:50% 45%;filter:saturate(.63) sepia(.17);transition:transform .25s ease}
.archive-almg img{object-position:center 17%;filter:saturate(.56) sepia(.18)}
.archive-text{display:grid;grid-template-columns:minmax(0,1fr);position:relative;padding:16px 54px 16px 16px;gap:5px;word-break:normal;overflow-wrap:anywhere}
.archive-text .micro,.archive-index .micro{color:#ff9b7a}.archive-text strong,.archive-index strong{font:400 clamp(1.55rem,3.35vw,2.7rem)/.94 var(--serif)}.archive-text>span:last-child{font-size:.7rem;color:#f3e5da}
.archive-text .micro b,.archive-index .micro b{margin-inline-end:.38em;font-variant-numeric:tabular-nums}
.archive-arr{position:absolute;right:13px;bottom:14px;box-sizing:content-box;width:18px;height:18px;padding:9px;border:1px solid #dac2b0;border-radius:50%;background:#13080683}
.archive-side{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
.archive-index{position:relative;display:grid;align-content:center;min-height:86px;gap:7px;padding:12px 48px 12px 15px;overflow-wrap:anywhere;border:1px solid #433126;border-radius:14px;color:#f6e5d9;text-decoration:none;background:var(--grain),linear-gradient(145deg,#1b110d,#0a0807)}
.archive-index strong{font-size:clamp(1.2rem,2.3vw,1.72rem)}.archive-index svg{position:absolute;right:13px;top:calc(50% - 9px);color:#ff8c6c}
.archive-lead:hover,.archive-index:hover,.archive-lead:focus-visible,.archive-index:focus-visible{border-color:#ff875f}.archive-lead:hover img{transform:scale(1.025)}
.front :is(a,button):focus-visible{outline:2px solid #ffc1a4;outline-offset:3px}
@media (min-width:616px){.archive-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.archive-side{grid-column:1/-1;grid-template-columns:repeat(2,minmax(0,1fr))}.mast-plate{aspect-ratio:2.38}.mast h1{font-size:clamp(2.5rem,9.75vw,5.1rem)}}
@media (min-width:900px){.mast{grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:clamp(16px,2vw,34px);padding-top:clamp(96px,9vw,130px)}.mast h1{font-size:clamp(2.65rem,8.25vw,7.4rem)}.mast-plate{aspect-ratio:1.62}.archive-grid{grid-template-columns:minmax(0,1.24fr) minmax(0,1fr) minmax(0,.79fr)}.archive-side{grid-column:auto;grid-template-columns:minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){.archive-lead img{transition:none}.archive-lead:hover img{transform:none}}
</style>
