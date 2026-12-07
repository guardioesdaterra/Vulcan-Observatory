<template>
  <section v-if="list.length" class="pc" aria-labelledby="pc-h">
    <h2 id="pc-h" class="mono pc-h">{{ t('Conexões possíveis') }}</h2>
    <p class="mono pc-n">{{ t('Pessoas com áreas ou cidade em comum.') }}</p>
    <ul>
      <li v-for="c in list" :key="c.slug">
        <NuxtLink :to="{ path: '/pessoa', query: { slug: c.slug } }"><b>{{ c.display_name }}</b><span class="mono">{{ c.shared.join(' · ') }}</span></NuxtLink>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{ slug: string; roles: string[]; city?: string | null }>()
const { t } = useLocale()
const api = useApiBase()
type P = { slug: string; display_name: string; roles?: string[]; city?: string | null }
const all = ref<P[]>([])
const list = computed(() => all.value.filter((p) => p.slug !== props.slug).map((p) => {
  const shared = (p.roles || []).filter((r) => props.roles.includes(r))
  if (props.city && p.city === props.city) shared.push(p.city)
  return { ...p, shared }
}).filter((p) => p.shared.length).sort((a, b) => b.shared.length - a.shared.length || a.display_name.localeCompare(b.display_name, 'pt')).slice(0, 6))
onMounted(async () => { try { all.value = (await $fetch<{ people: P[] }>(`${api}/api/people`)).people || [] } catch { /* optional */ } })
</script>

<style scoped>
.pc { border-top: 1px solid var(--hair); padding-top: 1.4rem; margin: 2rem 0 }
.pc-h { margin: 0 0 .3rem; font-size: 0.8125rem; letter-spacing: .12em; text-transform: uppercase; opacity: .7 } .pc-n { margin: 0 0 1rem; font-size: 0.8125rem; opacity: .6 }
.pc ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: .6rem }
.pc a { display: grid; gap: .25rem; padding: .8rem 1rem; border: 1px solid var(--hair); border-radius: 18px; background: var(--surface); color: var(--ink); text-decoration: none; min-height: 44px } .pc a:hover, .pc a:focus-visible { border-color: var(--acc); outline: 0 }
.pc b { font-weight: 500 } .pc span { font-size: 0.7812rem; letter-spacing: .08em; text-transform: uppercase; color: var(--acc-t) }
</style>
