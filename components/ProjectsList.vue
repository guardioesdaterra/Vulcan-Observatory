<template>
  <section v-if="projects.length" class="pj" aria-labelledby="pj-h">
    <h2 id="pj-h" class="mono pj-h">{{ t('Projetos') }}</h2>
    <ul>
      <li v-for="p in projects" :key="p.id">
        <NuxtLink :to="{ path: '/projeto', query: { slug: p.slug } }">
          <b class="display">{{ p.title }}</b>
          <span v-if="p.summary" class="pj-s">{{ p.summary }}</span>
          <span v-if="p.areas?.length" class="mono pj-a"><i v-for="a in p.areas.slice(0, 3)" :key="a">{{ a }}</i></span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{ ownerType: 'person' | 'place'; ownerId: string }>()
const { t } = useLocale()
const api = useApiBase()
type Pj = { id: string; slug: string; title: string; summary?: string | null; areas?: string[] | null }
const projects = ref<Pj[]>([])
async function load() {
  projects.value = []
  if (!props.ownerId) return
  try { const r = await $fetch<{ projects: Pj[] }>(`${api}/api/projects`, { query: { owner_type: props.ownerType, owner_id: props.ownerId } }); projects.value = r.projects || [] } catch { /* optional block: stay hidden */ }
}
onMounted(load)
watch(() => props.ownerId, load)
</script>

<style scoped>
.pj { border-top: 1px solid var(--hair); padding-top: 1.4rem; margin: 2rem 0 }
.pj-h { margin: 0 0 1rem; font-size: 0.8125rem; letter-spacing: .12em; text-transform: uppercase; opacity: .7 }
.pj ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: .7rem }
.pj a { display: grid; gap: .4rem; padding: 1rem 1.1rem; border: 1px solid var(--hair); border-radius: 20px; background: var(--surface); color: var(--ink); text-decoration: none; height: 100%; transition: border-color .2s } .pj a:hover, .pj a:focus-visible { border-color: var(--acc); outline: 0 }
.pj b { font-size: 1.35rem; line-height: 1.05; font-weight: 400 } .pj-s { font-size: 0.8438rem; line-height: 1.5; opacity: .85 }
.pj-a { display: flex; flex-wrap: wrap; gap: .2rem .7rem; font-size: 0.7812rem; letter-spacing: .08em; text-transform: uppercase } .pj-a i { font-style: normal; color: var(--acc-t) }
</style>
