<template>
  <!-- Paleta de busca do site, num componente so. O site e a Rede montam este
       componente: assim o botao de busca do header funciona nos dois builds. -->
  <LazyCommandSearch v-if="paletteOn" />
</template>

<script setup lang="ts">
const { openReq, toggleReq, requestToggle } = useCommandSearch()
const paletteOn = computed(() => openReq.value > 0 || toggleReq.value > 0)
onMounted(() => {
  const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); requestToggle() } }
  addEventListener('keydown', onKey)
  onBeforeUnmount(() => removeEventListener('keydown', onKey))
})
</script>
