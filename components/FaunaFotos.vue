<template>
  <div id="fauna" class="ff">
    <h3 class="display xp-h3">{{ en ? 'Animals recorded on the plateau, in photos' : 'Animais registrados no planalto, em fotos' }}</h3>
    <p class="xp-note">{{ en
      ? 'Photos are from Wikimedia Commons under reuse licences, with author and licence on each one. The species text comes from the cited papers. Most photos were not taken on the plateau, and each caption says what the file page tells us about the place.'
      : 'As fotos vêm do Wikimedia Commons, com licença de reuso, e cada uma mostra autor e licença. O texto de cada espécie vem do artigo citado. A maioria das fotos não foi tirada no planalto, e cada legenda diz o que a página do arquivo informa sobre o local.' }}</p>
    <FaunaSize class="ff-z" />
    <ul class="ff-g" :style="{ '--fz': fz + 'px' }">
      <li v-for="p in FAUNA_FOTOS" :id="p.synonym ? p.id : undefined" :key="p.id" class="ff-c">
        <figure>
          <img :src="base + 'fauna/foto/' + p.file" :width="p.w" :height="p.h" loading="lazy" decoding="async" :alt="(en ? p.nameEn : p.namePt) + ', ' + p.sci">
          <figcaption class="mono">
            {{ en ? 'Photo' : 'Foto' }}: {{ p.author }}, <a :href="p.licenseUrl" target="_blank" rel="noopener license">{{ p.license }}</a>,
            <a :href="p.page" target="_blank" rel="noopener">Wikimedia Commons</a>. {{ en ? p.placeEn : p.placePt }}
          </figcaption>
        </figure>
        <div class="ff-t">
          <b class="display ff-n">{{ en ? p.nameEn : p.namePt }}</b>
          <span class="ff-s"><i>{{ p.sci }}</i><template v-if="p.synonym"> ({{ en ? "syn." : "sin." }} <i>{{ p.synonym }}</i>)</template></span>
          <p><u>{{ en ? 'Where' : 'Onde' }}</u> {{ en ? p.whereEn : p.wherePt }}</p>
          <p v-if="p.statusPt">{{ en ? p.statusEn : p.statusPt }}</p>
          <p class="ff-m"><a :href="'https://doi.org/' + p.doi" target="_blank" rel="noopener">{{ p.cite }}</a></p>
          <LoboWalk v-if="p.id === 'lobo'" />
        </div>
      </li>
    </ul>
    <ul class="ff-g ff-miss" :style="{ '--fz': fz + 'px' }">
      <li v-for="m in MISSING" :key="m.sci" class="ff-c">
        <figure>
          <div class="ff-ph" role="img" :aria-label="(en ? 'Photo: ' : 'Foto: ') + m.sci">
            <span class="mono">{{ en ? 'Photo of this species' : 'Foto desta espécie' }}</span>
            <small>{{ en ? 'Do you have one under a reuse licence? Send it with author and licence.' : 'Tem uma com licença de reuso? Envie com autor e licença.' }}</small>
          </div>
          <figcaption class="mono">{{ en ? 'No photo with a reuse licence was found.' : 'Nenhuma foto com licença de reuso foi encontrada.' }}</figcaption>
        </figure>
        <div class="ff-t">
          <b class="display ff-n">{{ en ? m.nameEn : m.namePt }}</b>
          <i class="ff-s">{{ m.sci }}</i>
          <p><u>{{ en ? 'Where' : 'Onde' }}</u> {{ en ? m.whereEn : m.wherePt }}</p>
          <p class="ff-m"><a :href="'https://doi.org/' + NEVES_DOI" target="_blank" rel="noopener">Neves et al., 2018</a></p>
          <ContributeBtn kind="foto" :species="m.sci" :text="en ? 'Contribute a photo' : 'Contribuir com foto'" sm />
        </div>
      </li>
    </ul>
    <p class="xp-note">{{ en
      ? 'Scinax caldarum and Scinax ranki appear as silhouettes on the pages above (no reuse-licensed photo).'
      : 'Scinax caldarum e Scinax ranki aparecem como silhueta nas páginas acima (sem foto com licença de reuso).' }}</p>
  </div>
</template>

<script setup lang="ts">
import { FAUNA_FOTOS } from '~/content/fauna-fotos'
const { locale } = useLocale()
const { fz } = useFaunaSize()
const en = computed(() => locale.value === 'en')
const NEVES_DOI = '10.1590/0001-3765201820170203'
const MISSING = [
  { sci: 'Scinax caldarum', namePt: 'Perereca Scinax caldarum', nameEn: 'Treefrog Scinax caldarum', wherePt: 'Uma das quatro espécies de anuros registradas como restritas ao Planalto de Poços de Caldas.', whereEn: 'One of four anuran species recorded as restricted to the Poços de Caldas Plateau.' },
  { sci: 'Scinax ranki', namePt: 'Perereca Scinax ranki', nameEn: 'Treefrog Scinax ranki', wherePt: 'Uma das quatro espécies de anuros registradas como restritas ao Planalto de Poços de Caldas.', whereEn: 'One of four anuran species recorded as restricted to the Poços de Caldas Plateau.' },
]
const base = useRuntimeConfig().app.baseURL
</script>

<style scoped>
.ff-g { list-style:none; margin:1.4rem 0; padding:0; display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr)); gap:1.6rem }
.ff-c { display:flex; flex-direction:column; gap:.8rem; border-top:1px solid var(--hair); padding-top:.9rem }
.ff-c figure { margin:0 } .ff-c img { display:block; width:100%; height:15rem; object-fit:cover; border-radius:10px; background:var(--hair) }
.ff-c figcaption { margin-top:.4rem; font-size:.68rem; line-height:1.45; color:var(--mut) } .ff-c figcaption a, .ff-m a { color:inherit; text-decoration:underline }
.ff-t { display:flex; flex-direction:column; gap:.3rem; font-size:var(--fz, 17px) } .ff-t p { margin:0 } .ff-t u { text-decoration:none; font-weight:600; margin-right:.3rem }
.ff-n { font-size:calc(var(--fz, 17px) * 1.6); font-weight:400; line-height:1.1 } .ff-s { color:var(--mut) } .ff-m { font-size:calc(var(--fz, 17px) * .85); color:var(--mut) }
.ff-miss { margin-top:0 }
.ff-ph { height:15rem; border-radius:10px; border:2px dashed var(--mut); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.6rem; text-align:center; padding:1rem; color:var(--mut); background:repeating-linear-gradient(135deg,transparent 0 12px,rgba(128,128,128,.07) 12px 24px) }
.ff-ph .mono { font-size:.8rem; text-transform:uppercase; letter-spacing:.08em; color:inherit } .ff-ph small { font-size:.8rem; max-width:16rem }
</style>
