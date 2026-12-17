<template>
  <footer class="foot">
    <div class="fs-row fs-l fs-foot"><FaunaSil id="lobo" big /></div>
    <div class="big">{{ t('A gente vive') }}<br />{{ t('de água,') }} <i>{{ t('não') }}</i><br />{{ t('de minério') }}</div>
    <div class="mono" style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-top:8vh">
      <span>{{ t('Dados públicos, com fonte e data em cada item.') }}</span>
      <span><NuxtLink to="/fontes">{{ t('Fontes') }}</NuxtLink> · <NuxtLink to="/perguntas">{{ t('Perguntas') }}</NuxtLink> · <NuxtLink to="/isso-me-afeta">{{ t('Isso me afeta?') }}</NuxtLink> · <NuxtLink to="/soberania">{{ t('Soberania') }}</NuxtLink> · <NuxtLink to="/jornal">{{ t('Jornal') }}</NuxtLink> · <template v-if="cortaStudio"><a :href="cortaStudio">{{ locale === 'en' ? 'Corta! Reel editor' : 'Corta! · Editor de reels' }}</a> · </template><NuxtLink to="/privacidade">{{ t('Privacidade') }}</NuxtLink> · <NuxtLink to="/termos">{{ t('Termos') }}</NuxtLink> · <a href="https://guardioesdaterra.github.io/EG-Maps/vulcan-observatory/">EG-Maps</a> · <a href="https://github.com/guardioesdaterra/Vulcan-Observatory">GitHub</a> · <a :href="legacy">{{ t('Página original') }}</a></span>
    </div>
    <div class="fdata">
      <p class="mono fcredit">{{ t('Feito por Tupã Levi e suas ferramentas de tecnologia') }}</p>
      <p class="mono">{{ t('Sobre os dados: os números e as informações deste site vêm de artigos científicos e de bases públicas, citados em cada item (por exemplo ANM/SIGMINE, OpenStreetMap e Mapa da Cultura). Os valores são os das publicações citadas. Viu um erro ou tem uma fonte melhor? Use o botão abaixo.') }}</p>
      <p class="mono"><button type="button" class="onb-re" @click="reopen">{{ locale === 'en' ? 'Watch the introduction' : 'Ver a apresentação' }}</button></p>
      <InstallApp />
      <NuxtLink v-if="readingPage" to="/contribuir" class="btn line foot-contribute">{{ t('Contribuir') }}</NuxtLink>
      <ContributeBtn kind="noticia" note="Correção de dado" :text="t('Sugerir correção')" sm />
    </div>
  </footer>
  <NuxtLink v-if="route.name !== 'index' && !readingPage && !route.meta.dedicatedContribution" to="/contribuir" class="fab" data-cursor=""><span aria-hidden="true">+</span><span class="fab-t"> {{ t('Contribuir') }}</span></NuxtLink>
</template>

<script setup lang="ts">
const { t, locale } = useLocale()
const route = useRoute()
const readingPage = computed(() => /^\/(?:pessoa|curriculo)(?:\/|$)/.test(route.path))
const reopen = () => window.dispatchEvent(new Event('vo:onboarding'))
const cortaStudio = import.meta.dev ? '' : useRuntimeConfig().app.baseURL + 'ferramentas/reels/'
const legacy = useRuntimeConfig().app.baseURL + 'legacy/'
</script>
