<template>
  <main>
    <PageHead :kicker="t('O projeto')" :title="t('Sobre')" :lede="t('O Observatório do Vulcão reúne informação pública do Planalto Alcalino: Caldas, Poços de Caldas, Águas da Prata, Andradas, Santa Rita de Caldas, São João da Boa Vista, Ibitiúra de Minas, Bandeira do Sul, Divinolândia, Santo Antônio do Jardim, Botelhos, São Sebastião da Grama e Vargem Grande do Sul.')" />
    <div class="sb-loop" aria-hidden="true"><VoTextLoop text="Terra viva ✦ Água rara" shape="wave" :speed="60" :font-size="40" :ribbon="false" :uppercase="false" :scroll-boost="0" /></div>
    <div class="fs-row fs-pg fs-r"><FaunaSil id="sagui" /></div>
    <ul class="rules">
      <li>Só fontes públicas e permitidas.</li>
      <li>O Observatório é um agregador. Os dados de cultura vêm do Mapa da Cultura (MinC), da Floresta Ativista, do Fora do Eixo e da Mídia Ninja, além do OpenStreetMap. Cada item mostra a fonte e a data.</li>
      <li>Cada item mostra a fonte, a licença quando existe e a data da coleta.</li>
      <li>Dados de pessoas físicas só quando publicados por fonte pública e sem contatos pessoais.</li>
      <li>Em breve: cadastro colaborativo com entrada por Google e lista de e-mails autorizados, gerida por administradores.</li>
    </ul>
    <div class="divider-pixel" aria-hidden="true" />
    <p><a class="btn line" :href="base + 'legacy/'">Ver o site anterior</a> <span class="muted"> Explicação original do projeto, em inglês, preservada como estava.</span></p>
  </main>
    <div class="fs-row fs-pg fs-r"><FaunaSil id="libelula" /></div>
</template>

<script setup lang="ts">
const { t } = useLocale()
const base = useRuntimeConfig().app.baseURL
const img = useImg()
useHead({ title: 'Sobre · Vulcao Observatory' })
</script>

<style scoped>
.sb-mask { display:block; width:100%; min-height:clamp(7rem,22vw,14rem); margin:0 0 1rem }
.sb-se { height:auto; margin:2rem 0 }
.sb-wall { height:clamp(18rem,60vh,32rem); margin:2rem 0; border-radius:16px; overflow:hidden; background:var(--paper) }
.sb-loop { margin:0 0 1rem; max-height:9rem; overflow:hidden; color:var(--ink) }
.rules { list-style: none; padding: 0; margin: calc(var(--px)*8) 0 calc(var(--px)*12); display: grid; gap: calc(var(--px)*5); max-width: 72ch }
.rules li { position: relative; padding-left: calc(var(--px)*7) }
.rules li::before { content: ''; position: absolute; left: 0; top: .4em; width: calc(var(--px)*2); height: calc(var(--px)*2); background: var(--accent-2); box-shadow: var(--px) var(--px) 0 var(--shadow) }
</style>
