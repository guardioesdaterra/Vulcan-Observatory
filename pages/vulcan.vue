<template>
  <Vulcan3D />
</template>

<script setup lang="ts">
// A pagina inteira (mapa + HUD) vive no componente: ele precisa do estado da camera
// e dos contadores no mesmo lugar em que o MapLibre roda.
usePageTitle('Vulcan em 3D', 'Vulcan in 3D')
useHead({ htmlAttrs: { class: 'vulcan-pg' } })
</script>
