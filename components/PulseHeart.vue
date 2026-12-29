<script setup lang="ts">
import { computed, onUnmounted, ref, watch, type CSSProperties } from 'vue';

export type PulseHeartIcon = 'heart' | 'star' | 'thumb';

interface PulseHeartProps {
  liked?: boolean;
  defaultLiked?: boolean;
  count?: number;
  showCount?: boolean;
  icon?: PulseHeartIcon;
  idleOutline?: boolean;
  size?: number;
  corner?: number;
  likedColor?: string;
  idleColor?: string;
  pillColor?: string;
  textColor?: string;
  duration?: number;
  dotSize?: number;
  overshoot?: number;
  beat?: number;
  rollDuration?: number;
  disabled?: boolean;
  label?: string;
  className?: string;
}

type IconData = readonly (readonly [string, { readonly [key: string]: string | number }])[];
type Roll = { a: string; b: string; at: number; up: boolean };
type Cell = { ch: string } | { top: string; bottom: string };

const OUT = 0.4;
const ICONS: Record<PulseHeartIcon, IconData> = {
  heart: [
    ['path', { d: 'M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.566Z' }]
  ],
  star: [
    ['path', { d: 'M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.9L12 3.5Z' }]
  ],
  thumb: [
    ['path', { d: 'M7 11v9M7 11l3.4-6.4a2 2 0 0 1 3.6 1.2V10h5.4a2 2 0 0 1 2 2.4l-1.2 5.5a2 2 0 0 1-2 1.6H7' }]
  ]
};

const back = (k: number, c: number) => {
  const u = k - 1;
  return 1 + (c + 1) * u ** 3 + c * u ** 2;
};
const swellOf = (t: number, c: number) =>
  t <= 0 ? 0 : t < OUT ? 1 - (1 - t / OUT) ** 3 : 1 - back((t - OUT) / (1 - OUT), c);
const format = (n: number) => new Intl.NumberFormat().format(n);
const reducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const props = withDefaults(defineProps<PulseHeartProps>(), {
  liked: undefined,
  defaultLiked: false,
  count: 0,
  showCount: true,
  icon: 'heart',
  idleOutline: true,
  size: 40,
  corner: 32,
  likedColor: 'var(--acc, #ff5a1f)',
  idleColor: 'var(--mut, #8b8b93)',
  pillColor: 'var(--surface, #232326)',
  textColor: 'var(--ink, #f5f5f5)',
  duration: 560,
  dotSize: 0.3,
  overshoot: 1.7,
  beat: 3,
  rollDuration: 350,
  disabled: false,
  label: 'Like',
  className: ''
});

const emit = defineEmits<{ change: [liked: boolean, count: number] }>();

const controlled = computed(() => props.liked !== undefined);
const inner = ref(props.defaultLiked);
const total = ref(props.count);
const liked = computed(() => (controlled.value ? !!props.liked : inner.value));
const shown = ref({ liked: liked.value, count: props.count });
const roll = ref<Roll | null>(null);

const rootRef = ref<HTMLButtonElement | null>(null);
const pillRef = ref<HTMLSpanElement | null>(null);
const heartRef = ref<HTMLSpanElement | null>(null);
const glyphRef = ref<SVGGElement | null>(null);
const roller: { el: HTMLSpanElement | null } = { el: null };
let raf = 0;
let rollTimer: ReturnType<typeof setTimeout> | undefined;
let viaPointer = false;
let shownNow = shown.value;

watch(
  () => props.count,
  c => (total.value = c)
);

watch(
  [liked, total],
  () => {
    if (raf) return;
    if (shownNow.liked === liked.value && shownNow.count === total.value) return;
    shownNow = { liked: liked.value, count: total.value };
    shown.value = shownNow;
  },
  { flush: 'post' }
);

watch(
  shown,
  () => {
    const root = rootRef.value;
    if (!root || root.dataset.instant === undefined) return;
    root.getBoundingClientRect();
    delete root.dataset.instant;
  },
  { flush: 'post' }
);

watch(
  roll,
  next => {
    const el = roller.el;
    if (!el || !next) return;
    el.style.transition = 'none';
    el.style.transform = `translateY(${next.up ? '0' : '-1em'})`;
    el.getBoundingClientRect();
    el.style.transition = '';
    el.style.transform = `translateY(${next.up ? '-1em' : '0'})`;
  },
  { flush: 'post' }
);

onUnmounted(() => {
  cancelAnimationFrame(raf);
  clearTimeout(rollTimer);
});

const startRoll = (from: number, to: number) => {
  if (from === to) return;
  const a = format(from);
  const b = format(to);
  const changed = a.length === b.length ? [...b].flatMap((ch, i) => (ch !== a[i] ? [i] : [])) : [];
  roll.value = { a, b, at: changed.length === 1 ? changed[0] : -1, up: to > from };
  clearTimeout(rollTimer);
  rollTimer = setTimeout(() => (roll.value = null), props.rollDuration);
};

const run = (nextLiked: boolean, nextCount: number) => {
  const root = rootRef.value;
  const heart = heartRef.value;
  const pill = pillRef.value;
  if (!root || !heart || !pill) return;
  const glyph = glyphRef.value;
  root.dataset.running = '';
  let swapped = false;
  let prev = 0;
  const t0 = performance.now();
  const tick = (now: number) => {
    const { duration: D, dotSize: dot, overshoot: c, beat: B } = props;
    const t = Math.min(1, (now - t0) / D);
    const step = prev ? now - prev : 1000 / 60;
    prev = now;
    const s = swellOf(t, c);
    const k = 1 - (1 - dot) * s;
    if (glyph) glyph.setAttribute('transform', `translate(12 12) scale(${k}) translate(-12 -12)`);
    else heart.style.transform = `scale(${k})`;
    pill.style.transform = `scale(${1 - (B / 100) * s})`;
    if (!swapped && t + step / 2 / D >= OUT) {
      swapped = true;
      root.dataset.liked = String(nextLiked);
      startRoll(shownNow.count, nextCount);
      shownNow = { liked: nextLiked, count: nextCount };
      shown.value = shownNow;
    }
    if (t < 1) {
      raf = requestAnimationFrame(tick);
      return;
    }
    raf = 0;
    if (glyph) glyph.removeAttribute('transform');
    heart.style.transform = '';
    pill.style.transform = '';
    delete root.dataset.running;
    if (liked.value !== shownNow.liked || total.value !== shownNow.count) {
      shownNow = { liked: liked.value, count: total.value };
      shown.value = shownNow;
    }
  };
  raf = requestAnimationFrame(tick);
};

const handlePointerDown = (e: PointerEvent) => {
  if (e.button !== 0 || props.disabled) return;
  viaPointer = true;
  if (!reducedMotion() && rootRef.value) rootRef.value.dataset.pressed = '';
};
const handlePointerUp = () => {
  if (rootRef.value) delete rootRef.value.dataset.pressed;
};
const handlePointerCancel = () => {
  viaPointer = false;
  handlePointerUp();
};
const handleKeyDown = () => {
  viaPointer = false;
};
const handleClick = (e: MouseEvent) => {
  if (props.disabled || raf) return;
  const pointer = viaPointer && e.detail !== 0;
  viaPointer = false;
  const nextLiked = !liked.value;
  const nextCount = total.value + (nextLiked ? 1 : -1);
  if (!controlled.value) inner.value = nextLiked;
  total.value = nextCount;
  emit('change', nextLiked, nextCount);
  if (pointer && !reducedMotion()) run(nextLiked, nextCount);
  else if (rootRef.value) rootRef.value.dataset.instant = '';
};

const paths = computed(() => ICONS[props.icon] || ICONS.heart);
const text = computed(() => format(shown.value.count));
const cells = computed<Cell[]>(() => {
  const r = roll.value;
  if (!r) return [...text.value].map(ch => ({ ch }));
  if (r.at === -1) return [{ top: r.up ? r.a : r.b, bottom: r.up ? r.b : r.a }];
  return [...r.b].map((ch, i) => (i === r.at ? { top: r.up ? r.a[i] : ch, bottom: r.up ? ch : r.a[i] } : { ch }));
});

const rootStyle = computed(
  () =>
    ({
      '--ph-size': `${props.size}px`,
      '--ph-corner': `${props.corner}px`,
      '--ph-pill': props.pillColor,
      '--ph-idle': props.idleColor,
      '--ph-liked': props.likedColor,
      '--ph-text': props.textColor,
      '--ph-roll': `${props.rollDuration}ms`,
      '--ph-stroke': `${(1.5 * props.size) / 24}px`,
      '--ph-ease-out': 'cubic-bezier(0.23, 1, 0.32, 1)'
    }) as CSSProperties
);
</script>

<template>
  <button
    ref="rootRef"
    type="button"
    :aria-pressed="liked"
    :disabled="disabled"
    :data-liked="String(shown.liked)"
    :data-solid="idleOutline ? undefined : ''"
    :data-no-count="showCount ? undefined : ''"
    class="ph"
    :class="className"
    :style="rootStyle"
    @pointerdown="handlePointerDown"
    @pointerup="handlePointerUp"
    @pointerleave="handlePointerUp"
    @pointercancel="handlePointerCancel"
    @keydown="handleKeyDown"
    @click="handleClick"
  >
    <span
      ref="pillRef"
      class="ph-pill"
    >
      <span
        ref="heartRef"
        class="ph-glyph"
        aria-hidden="true"
      >
        <slot name="icon">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <g ref="glyphRef">
              <path
                v-for="[, attrs] in paths"
                :key="String(attrs.key)"
                :d="String(attrs.d)"
                vector-effect="non-scaling-stroke"
              />
            </g>
          </svg>
        </slot>
      </span>
      <span
        v-if="showCount"
        class="ph-count"
        aria-hidden="true"
      >
        <template v-for="(cell, i) in cells" :key="'ch' in cell ? `c${i}` : `r${i}`">
          <span v-if="'ch' in cell">{{ cell.ch }}</span>
          <span v-else class="ph-roll-cell">
            <span
              :ref="(el: unknown) => (roller.el = el as HTMLSpanElement | null)"
              class="ph-roll"
            >
              <span>{{ cell.top }}</span>
              <span>{{ cell.bottom }}</span>
            </span>
          </span>
        </template>
      </span>
      <span class="sr-only">{{ showCount ? `${label}, ${format(total)}` : label }}</span>
    </span>
  </button>
</template>

<style scoped>
.ph {
  position:relative; display:inline-flex; align-items:center; justify-content:center;
  margin:0; padding:0; border:0; border-radius:var(--ph-corner); outline:none;
  background:transparent; color:var(--ph-text); font-family:inherit; cursor:pointer;
  user-select:none; touch-action:manipulation; -webkit-touch-callout:none;
  transition:transform 160ms var(--ph-ease-out);
}
.ph:disabled { opacity:.55; cursor:default }
.ph[data-pressed] { transform:scale(.97) }
.ph:focus-visible { outline:2px solid color-mix(in srgb, var(--ph-liked) 60%, transparent); outline-offset:3px }
@media (pointer:coarse) { .ph { min-width:44px; min-height:44px } }
.ph-pill {
  display:inline-flex; align-items:center; gap:calc(var(--ph-size) * .25);
  padding:calc(var(--ph-size) * .3); padding-inline-end:calc(var(--ph-size) * .4);
  border-radius:var(--ph-corner); background:var(--ph-pill); transform-origin:center;
}
.ph[data-no-count] .ph-pill { padding-inline-end:calc(var(--ph-size) * .3) }
@media (prefers-contrast:more) { .ph-pill { box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--ph-text) 25%, transparent) } }
.ph-glyph {
  display:block; width:var(--ph-size); height:var(--ph-size); color:var(--ph-idle);
  transform-origin:center; transition:color 160ms ease;
}
.ph-glyph svg { display:block; width:100%; height:100%; overflow:visible; fill:none; stroke:currentColor; stroke-width:var(--ph-stroke); stroke-linecap:round; stroke-linejoin:round }
.ph[data-liked="true"] .ph-glyph { color:var(--ph-liked) }
.ph[data-liked="true"] .ph-glyph svg, .ph[data-solid] .ph-glyph svg { fill:currentColor }
.ph[data-running] .ph-glyph, .ph[data-instant] .ph-glyph { transition:none }
@media (hover:hover) and (pointer:fine) {
  .ph:not(:disabled):not([data-liked="true"]):hover .ph-glyph { color:color-mix(in srgb, var(--ph-idle) 45%, var(--ph-liked)) }
}
.ph-count {
  display:inline-flex; font-weight:600; font-variant-numeric:tabular-nums; line-height:1;
  letter-spacing:-.1px; font-size:calc(var(--ph-size) * .5); color:var(--ph-text);
}
.ph-count > span { display:block; height:1em }
.ph-roll-cell { position:relative; overflow:hidden }
.ph-roll { display:flex; flex-direction:column; transition:transform var(--ph-roll) var(--ph-ease-out) }
.ph-roll > span { display:block; height:1em; line-height:1 }
@media (prefers-reduced-motion: reduce) {
  .ph, .ph-glyph, .ph-roll { transition:none }
  .ph[data-pressed] { transform:none }
}
</style>
