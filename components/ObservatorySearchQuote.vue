<template>
  <q class="search-quote">{{ quote.before }}<mark>{{ quote.match }}</mark>{{ quote.after }}</q>
</template>

<script setup lang="ts">
import type { SearchQuote } from '~/utils/observatorySearch.mjs'
defineProps<{ quote: SearchQuote }>()
</script>

<style scoped>
.search-quote { display:block; min-width:0; font-size:.9rem; line-height:1.4; font-weight:400; overflow-wrap:anywhere }
.search-quote mark { background:#ffd64f; color:#201a08; border-radius:.12em }
</style>
