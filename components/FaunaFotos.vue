<template>
  <div id="fauna" class="ff">
    <h3 class="display xp-h3">{{ en ? 'Animals recorded on the plateau, in photos' : 'Animais registrados no planalto, em fotos' }}</h3>
    <p class="xp-note">{{ en
      ? 'Photos are from Wikimedia Commons under reuse licences, with author and licence on each one. The species text comes from the cited papers. Most photos were not taken on the plateau, and each caption says what the file page tells us about the place.'
      : 'As fotos vêm do Wikimedia Commons, com licença de reuso, e cada uma mostra autor e licença. O texto de cada espécie vem do artigo citado. A maioria das fotos não foi tirada no planalto, e cada legenda diz o que a página do arquivo informa sobre o local.' }}</p>
    <ul class="ff-g">
      <li v-for="p in FAUNA_FOTOS" :key="p.id" class="ff-c">
        <figure>
          <img :src="base + 'fauna/foto/' + p.file" :width="p.w" :height="p.h" loading="lazy" decoding="async" :alt="(en ? p.nameEn : p.namePt) + ', ' + p.sci">
          <figcaption class="mono">
            {{ en ? 'Photo' : 'Foto' }}: {{ p.author }}, <a :href="p.licenseUrl" target="_blank" rel="noopener license">{{ p.license }}</a>,
            <a :href="p.page" target="_blank" rel="noopener">Wikimedia Commons</a>. {{ en ? p.placeEn : p.placePt }}
          </figcaption>
        </figure>
        <div class="ff-t">
          <b class="display ff-n">{{ en ? p.nameEn : p.namePt }}</b>
          <i class="ff-s">{{ p.sci }}</i>
          <p><u>{{ en ? 'Where' : 'Onde' }}</u> {{ en ? p.whereEn : p.wherePt }}</p>
          <p v-if="p.statusPt">{{ en ? p.statusEn : p.statusPt }}</p>
          <p class="ff-m"><a :href="'https://doi.org/' + p.doi" target="_blank" rel="noopener">{{ p.cite }}</a></p>
        </div>
      </li>
    </ul>
    <p class="xp-note">{{ en
      ? 'No photo with a reuse licence was found for Scinax caldarum and Scinax ranki, so they appear only as silhouettes on the pages above.'
      : 'Não achamos foto com licença de reuso de Scinax caldarum e Scinax ranki, então elas aparecem só como silhueta nas páginas acima.' }}</p>
  </div>
</template>

<script setup lang="ts">
import { FAUNA_FOTOS } from '~/content/fauna-fotos'
const { locale } = useLocale()
const en = computed(() => locale.value === 'en')
const base = useRuntimeConfig().app.baseURL
</script>

<style scoped>
.ff-g { list-style:none; margin:1.4rem 0; padding:0; display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr)); gap:1.6rem }
.ff-c { display:flex; flex-direction:column; gap:.8rem; border-top:1px solid var(--hair); padding-top:.9rem }
.ff-c figure { margin:0 } .ff-c img { display:block; width:100%; height:15rem; object-fit:cover; border-radius:10px; background:var(--hair) }
.ff-c figcaption { margin-top:.4rem; font-size:.68rem; line-height:1.45; color:var(--mut) } .ff-c figcaption a, .ff-m a { color:inherit; text-decoration:underline }
.ff-t { display:flex; flex-direction:column; gap:.3rem; font-size:.9rem } .ff-t p { margin:0 } .ff-t u { text-decoration:none; font-weight:600; margin-right:.3rem }
.ff-n { font-size:1.4rem; font-weight:400; line-height:1.1 } .ff-s { color:var(--mut) } .ff-m { font-size:.75rem; color:var(--mut) }
</style>
