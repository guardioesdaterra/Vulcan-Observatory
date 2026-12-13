<template><PersonProfile :slug="String(route.params.slug || '')" /></template>

<script setup lang="ts">
const route = useRoute()
</script>
