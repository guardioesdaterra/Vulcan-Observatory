<template>
  <svg class="ink-mandala" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="1">
      <circle cx="100" cy="100" r="96" opacity=".5" />
      <circle cx="100" cy="100" r="72" opacity=".7" />
      <circle cx="100" cy="100" r="40" />
      <circle cx="100" cy="100" r="14" />
      <g v-for="i in 12" :key="'p' + i" :transform="`rotate(${(i - 1) * 30} 100 100)`">
        <path d="M100 28 C 112 52, 112 68, 100 88 C 88 68, 88 52, 100 28 Z" opacity=".8" />
        <line x1="100" y1="4" x2="100" y2="22" opacity=".5" />
      </g>
      <g v-for="i in 24" :key="'d' + i" :transform="`rotate(${(i - 1) * 15} 100 100)`">
        <circle cx="100" cy="60" r="1.6" fill="currentColor" stroke="none" opacity=".7" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.ink-mandala { display: block; width: 100%; height: auto; color: inherit }
</style>
