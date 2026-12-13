<template><PersonProfile :slug="slug" :person-id="personId" @resolved="canonicalize" /></template>

<script setup lang="ts">
const route = useRoute()
const slug = computed(() => typeof route.query.slug === 'string' ? route.query.slug : '')
const personId = computed(() => typeof route.query.id === 'string' ? route.query.id : '')
function canonicalize(resolvedSlug: string) {
  const { slug: _slug, id: _id, ...query } = route.query
  return navigateTo({ path: personPath(resolvedSlug), query, hash: route.hash }, { replace: true })
}
</script>
