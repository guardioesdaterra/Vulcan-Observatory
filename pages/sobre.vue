<template>
  <main>
    <PageHead kicker="O projeto" title="Sobre" lede="O Vulcan Observatory reúne informação pública do Planalto Alcalino: Caldas, Poços de Caldas, Águas da Prata, Andradas, Santa Rita de Caldas, São João da Boa Vista e Ibitiúra de Minas." />
    <div class="fs-row fs-pg fs-r"><FaunaSil id="sagui" /></div>
    <ul class="rules">
      <li>Só fontes públicas e permitidas. Não coletamos Facebook, Instagram nem Google Maps.</li>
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
const base = useRuntimeConfig().app.baseURL
useHead({ title: 'Sobre · Vulcan Observatory' })
</script>

<style scoped>
.rules { list-style: none; padding: 0; margin: calc(var(--px)*8) 0 calc(var(--px)*12); display: grid; gap: calc(var(--px)*5); max-width: 72ch }
.rules li { position: relative; padding-left: calc(var(--px)*7) }
.rules li::before { content: ''; position: absolute; left: 0; top: .4em; width: calc(var(--px)*2); height: calc(var(--px)*2); background: var(--accent-2); box-shadow: var(--px) var(--px) 0 var(--shadow) }
</style>
