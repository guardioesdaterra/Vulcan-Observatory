<script setup lang="ts">
import { computed, onUnmounted, ref, useId, watch, type CSSProperties } from 'vue';

export interface GlideSelectOption {
  value: string;
  label: string;
  tag?: string;
}

interface GlideSelectProps {
  options?: (string | GlideSelectOption)[];
  modelValue?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  showTags?: boolean;
  accentColor?: string;
  surfaceColor?: string;
  highlightColor?: string;
  textColor?: string;
  size?: 'sm' | 'md' | 'lg';
  radius?: number;
  menuWidth?: number;
  placement?: 'top' | 'bottom';
  align?: 'left' | 'right';
  popDuration?: number;
  glideDuration?: number;
  rememberPosition?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

type Phase = 'closed' | 'open' | 'closing';

const SIZES: Record<string, { chip: number; row: number; font: number }> = {
  sm: { chip: 28, row: 26, font: 12 },
  md: { chip: 32, row: 30, font: 13 },
  lg: { chip: 44, row: 40, font: 14 }
};
const PAD = 4;
const GAP = 1;
const MENU_GAP = 6;

const norm = (o: string | GlideSelectOption): GlideSelectOption => (typeof o === 'string' ? { value: o, label: o } : o);
const typeaheadIndex = (items: GlideSelectOption[], from: number, ch: string) => {
  const c = ch.toLowerCase();
  const n = items.length;
  for (let k = 1; k <= n; k++) {
    const i = (from + k) % n;
    if (items[i].label.toLowerCase().startsWith(c)) return i;
  }
  return from;
};

const props = withDefaults(defineProps<GlideSelectProps>(), {
  options: () => ['One', 'Two', 'Three'],
  modelValue: undefined,
  value: undefined,
  defaultValue: undefined,
  placeholder: 'Select…',
  showTags: true,
  accentColor: 'var(--acc, #ff5a1f)',
  surfaceColor: 'var(--surface, #1b1714)',
  highlightColor: 'var(--paper, #2a221d)',
  textColor: 'var(--ink, #f5efe8)',
  size: 'md',
  radius: 10,
  menuWidth: 176,
  placement: 'bottom',
  align: 'left',
  popDuration: 180,
  glideDuration: 220,
  rememberPosition: true,
  disabled: false,
  ariaLabel: 'Select',
  className: ''
});

const emit = defineEmits<{ change: [value: string, option: GlideSelectOption]; 'update:modelValue': [value: string] }>();

const items = computed(() => props.options.map(norm));
const inner = ref(props.defaultValue ?? '');
const current = computed(() => props.value ?? props.modelValue ?? inner.value);
const selected = computed(() => items.value.findIndex(it => it.value === current.value));
const phase = ref<Phase>('closed');
const active = ref<number | null>(null);
const side = ref<'top' | 'bottom'>(props.placement);
const rootRef = ref<HTMLDivElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const menuRef = ref<HTMLDivElement | null>(null);
const pillRef = ref<HTMLSpanElement | null>(null);
let instant = false;
let closeTimer: ReturnType<typeof setTimeout> | undefined;
let scrub: { id: number; top: number } | null = null;
const id = useId();
const S = computed(() => SIZES[props.size] ?? SIZES.md);
const step = computed(() => S.value.row + GAP);
const popOut = computed(() => Math.round((props.popDuration * 2) / 3));

watch(
  phase,
  next => {
    if (next !== 'open') return;
    const el = menuRef.value;
    const root = rootRef.value;
    if (!el || !root) return;
    const r = root.getBoundingClientRect();
    const need = el.offsetHeight + MENU_GAP;
    side.value =
      props.placement === 'bottom' && r.bottom + need > window.innerHeight
        ? 'top'
        : props.placement === 'top' && r.top - need < 0
          ? 'bottom'
          : props.placement;
    el.style.transitionDuration = instant ? '0ms' : '';
    el.dataset.state = 'closed';
    void el.offsetHeight;
    el.dataset.state = 'open';
    const p = pillRef.value;
    if (p) {
      p.style.transition = 'none';
      p.style.transform = `translateY(${Math.max(0, selected.value) * step.value}px)`;
      p.style.opacity = '0';
      void p.offsetHeight;
      p.style.transition = '';
    }
  },
  { flush: 'post' }
);

watch(
  [active, phase, step],
  () => {
    const p = pillRef.value;
    if (!p || phase.value !== 'open') return;
    if (active.value === null) {
      p.style.opacity = '0';
      return;
    }
    const jump = instant || p.style.opacity !== '1';
    p.style.transitionDuration = jump ? '0ms, 150ms' : '';
    p.style.transform = `translateY(${active.value * step.value}px)`;
    p.style.opacity = '1';
    instant = false;
  },
  { flush: 'post' }
);

const open = (viaKey: boolean) => {
  if (props.disabled) return;
  clearTimeout(closeTimer);
  instant = true;
  active.value = selected.value >= 0 ? selected.value : viaKey ? 0 : null;
  phase.value = 'open';
};
const close = (mode: 'instant' | 'pop') => {
  active.value = null;
  clearTimeout(closeTimer);
  const el = menuRef.value;
  if (mode === 'instant' || !el) {
    phase.value = 'closed';
    return;
  }
  el.style.transitionDuration = '';
  el.dataset.state = 'closed';
  phase.value = 'closing';
  closeTimer = setTimeout(() => (phase.value = 'closed'), popOut.value + 20);
};
const pick = (i: number, viaKey: boolean) => {
  const it = items.value[i];
  if (!it) {
    close('instant');
    return;
  }
  if (it.value !== current.value) {
    if (props.value === undefined && props.modelValue === undefined) inner.value = it.value;
    emit('update:modelValue', it.value);
    emit('change', it.value, it);
    if (!viaKey && rootRef.value) rootRef.value.dataset.swap = '';
  }
  close('instant');
  triggerRef.value?.focus({ preventScroll: true });
};

const onTriggerKey = (e: KeyboardEvent) => {
  const k = e.key;
  const n = items.value.length;
  const cur = active.value ?? Math.max(0, selected.value);
  if (phase.value !== 'open') {
    if (k === 'Enter' || k === ' ' || k === 'ArrowDown' || k === 'ArrowUp') {
      e.preventDefault();
      open(true);
    }
    return;
  }
  const go = (i: number) => {
    e.preventDefault();
    instant = true;
    active.value = Math.min(n - 1, Math.max(0, i));
  };
  if (k === 'ArrowDown' || k === 'ArrowUp') go(active.value === null ? cur : cur + (k === 'ArrowDown' ? 1 : -1));
  else if (k === 'Home' || k === 'End') go(k === 'Home' ? 0 : n - 1);
  else if (k === 'Enter' || k === ' ') {
    e.preventDefault();
    pick(cur, true);
  } else if (k === 'Escape' || k === 'Tab') {
    if (k === 'Escape') e.preventDefault();
    close('instant');
  } else if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) go(typeaheadIndex(items.value, cur, k));
};
const onTriggerDown = (e: PointerEvent) => {
  if (e.button !== 0 || props.disabled) return;
  (e.currentTarget as HTMLElement).focus({ preventScroll: true });
  if (phase.value === 'open') close('pop');
  else open(false);
};

watch(phase, (next, _prev, onCleanup) => {
  if (next === 'closed') return;
  const onDown = (e: PointerEvent) => {
    if (rootRef.value && !rootRef.value.contains(e.target as Node)) close('pop');
  };
  document.addEventListener('pointerdown', onDown, true);
  onCleanup(() => document.removeEventListener('pointerdown', onDown, true));
});
watch(
  () => props.disabled,
  d => {
    if (d && phase.value !== 'closed') close('instant');
  }
);
onUnmounted(() => clearTimeout(closeTimer));

const rowAt = (y: number) => {
  const s = scrub;
  if (!s) return null;
  const i = Math.floor((y - s.top - PAD) / step.value);
  return i >= 0 && i < items.value.length ? i : null;
};
const onListDown = (e: PointerEvent) => {
  if (scrub) return;
  const el = e.currentTarget as HTMLElement;
  try {
    el.setPointerCapture(e.pointerId);
  } catch {
    // capture unavailable
  }
  scrub = { id: e.pointerId, top: el.getBoundingClientRect().top };
  instant = true;
  active.value = rowAt(e.clientY);
};
const onListMove = (e: PointerEvent) => {
  if (!scrub || scrub.id !== e.pointerId) return;
  const i = rowAt(e.clientY);
  if (i !== active.value) active.value = i;
};
const onListUp = (e: PointerEvent) => {
  if (!scrub || scrub.id !== e.pointerId) return;
  const i = e.type === 'pointerup' ? rowAt(e.clientY) : null;
  scrub = null;
  if (i !== null) pick(i, false);
  else if (!props.rememberPosition) active.value = null;
};
const onListOver = (e: PointerEvent) => {
  if (e.pointerType === 'touch' || scrub) return;
  const row = (e.target as HTMLElement).closest<HTMLElement>('[data-index]');
  if (!row) return;
  const i = Number(row.dataset.index);
  if (i !== active.value) active.value = i;
};
const onListLeave = () => {
  if (!scrub && !props.rememberPosition) active.value = null;
};
const onAnimationEnd = (e: AnimationEvent) => {
  if (e.animationName === 'gs-swap' && rootRef.value) delete rootRef.value.dataset.swap;
};

const rootStyle = computed(
  () =>
    ({
      '--gs-accent': props.accentColor,
      '--gs-surface': props.surfaceColor,
      '--gs-highlight': props.highlightColor,
      '--gs-text': props.textColor,
      '--gs-radius': `${props.radius}px`,
      '--gs-inner-radius': `${Math.max(3, props.radius - 4)}px`,
      '--gs-chip': `${S.value.chip}px`,
      '--gs-row': `${S.value.row}px`,
      '--gs-font': `${S.value.font}px`,
      '--gs-menu-w': `${props.menuWidth}px`,
      '--gs-pop': `${props.popDuration}ms`,
      '--gs-pop-out': `${popOut.value}ms`,
      '--gs-glide': `${props.glideDuration}ms`,
      '--gs-origin': `${side.value === 'bottom' ? 'top' : 'bottom'} ${props.align}`
    }) as CSSProperties
);
</script>

<template>
  <div
    ref="rootRef"
    class="gs"
    :class="className"
    :data-size="size"
    :data-disabled="disabled ? '' : undefined"
    :style="rootStyle"
    @animationend="onAnimationEnd"
  >
    <button
      ref="triggerRef"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="phase === 'open'"
      :aria-controls="`${id}-list`"
      :aria-activedescendant="active !== null ? `${id}-${active}` : undefined"
      :aria-label="ariaLabel"
      :disabled="disabled"
      class="gs-trigger"
      @pointerdown="onTriggerDown"
      @keydown="onTriggerKey"
    >
      <span
        :key="current"
        class="gs-label"
        :data-empty="selected < 0 ? '' : undefined"
      >
        {{ selected >= 0 ? items[selected].label : placeholder }}
      </span>
      <span
        class="gs-chev"
        aria-hidden="true"
      >
        <svg class="gs-ico" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </span>
    </button>
    <div
      v-if="phase !== 'closed'"
      ref="menuRef"
      class="gs-menu"
      data-state="open"
      :data-side="side"
      :data-align="align"
    >
      <div
        :id="`${id}-list`"
        role="listbox"
        :aria-label="ariaLabel"
        class="gs-list"
        :data-live="active !== null ? '' : undefined"
        @pointerover="onListOver"
        @pointerleave="onListLeave"
        @pointerdown="onListDown"
        @pointermove="onListMove"
        @pointerup="onListUp"
        @pointercancel="onListUp"
        @lostpointercapture="onListUp"
      >
        <span
          ref="pillRef"
          class="gs-pill"
          aria-hidden="true"
        />
        <div
          v-for="(it, i) in items"
          :id="`${id}-${i}`"
          :key="it.value"
          role="option"
          :aria-selected="i === selected"
          :data-index="i"
          class="gs-opt"
        >
          <span class="gs-opt-label">{{ it.label }}</span>
          <span
            v-if="showTags && it.tag"
            class="gs-opt-tag"
          >
            {{ it.tag }}
          </span>
          <span
            class="gs-opt-tick"
            :data-on="i === selected ? '' : undefined"
            aria-hidden="true"
          >
            <svg class="gs-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gs { position:relative; display:inline-block }
.gs[data-disabled] { opacity:.5 }
.gs-trigger {
  display:inline-flex; align-items:center; gap:6px; margin:0; padding:0 8px 0 10px; border:0; outline:none;
  font-family:inherit; font-weight:500; line-height:1; cursor:pointer; user-select:none; touch-action:manipulation;
  height:var(--gs-chip); border-radius:var(--gs-inner-radius); background:var(--gs-surface); color:var(--gs-text);
  font-size:var(--gs-font);
  transition:background-color 100ms ease, transform 160ms cubic-bezier(.23,1,.32,1);
}
.gs-trigger:disabled { cursor:default }
/* Chip de 32 px: o ::after invisível leva o alvo a ~44 px sem mudar o desenho nem a posição do menu. */
.gs-trigger { position:relative }
.gs-trigger::after { content:""; position:absolute; inset:-6px -2px; border-radius:inherit }
.gs-trigger:active:not(:disabled) { transform:scale(.97) }
.gs-trigger[aria-expanded="true"] { background:color-mix(in srgb, var(--gs-highlight) 60%, var(--gs-surface)) }
@media (hover:hover) and (pointer:fine) { .gs-trigger:hover:not(:disabled) { background:color-mix(in srgb, var(--gs-highlight) 60%, var(--gs-surface)) } }
.gs-label { opacity:1 }
.gs-label[data-empty] { opacity:.6 }
.gs[data-swap] .gs-label { animation:gs-swap 160ms ease }
.gs-chev { display:inline-flex; color:color-mix(in srgb, var(--gs-text) 55%, transparent); transition:transform 200ms cubic-bezier(.23,1,.32,1) }
.gs-trigger[aria-expanded="true"] .gs-chev { transform:rotate(180deg) }
.gs-menu {
  position:absolute; z-index:20; padding:4px; min-width:100%; width:var(--gs-menu-w);
  border-radius:var(--gs-radius); background:var(--gs-surface);
  box-shadow:0 4px 16px color-mix(in srgb, #000 22%, transparent);
  transform-origin:var(--gs-origin); opacity:0; transform:scale(.95);
  transition:opacity var(--gs-pop) cubic-bezier(.23,1,.32,1), transform var(--gs-pop) cubic-bezier(.23,1,.32,1);
}
.gs-menu[data-state="open"] { opacity:1; transform:scale(1) }
.gs-menu[data-state="closed"] { pointer-events:none; transition-duration:var(--gs-pop-out) }
.gs-menu[data-side="bottom"] { top:calc(100% + 6px) }
.gs-menu[data-side="top"] { bottom:calc(100% + 6px) }
.gs-menu[data-align="left"] { left:0 }
.gs-menu[data-align="right"] { right:0 }
.gs-list { position:relative; display:grid; gap:1px; touch-action:none }
.gs-pill {
  position:absolute; top:0; left:0; right:0; height:var(--gs-row); opacity:0; pointer-events:none;
  border-radius:var(--gs-inner-radius); background:var(--gs-highlight);
  transition:transform var(--gs-glide) cubic-bezier(.23,1,.32,1), opacity 150ms ease;
}
.gs-opt {
  position:relative; z-index:1; display:flex; align-items:center; gap:8px; padding:0 8px 0 10px;
  height:var(--gs-row); border-radius:var(--gs-inner-radius); color:var(--gs-text); font-size:var(--gs-font);
  cursor:pointer; user-select:none; transition:background-color 150ms ease;
}
.gs-opt[aria-selected="true"] { background:color-mix(in srgb, var(--gs-highlight) 60%, transparent) }
.gs-list[data-live] .gs-opt[aria-selected="true"] { background:transparent }
.gs-opt-label { flex:1; min-width:0; font-weight:500; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.gs-opt-tag { flex:none; color:color-mix(in srgb, var(--gs-text) 55%, transparent); font-size:calc(var(--gs-font) - 2px) }
.gs-opt-tick { display:inline-flex; flex:none; visibility:hidden; color:var(--gs-accent) }
.gs-opt-tick[data-on] { visibility:visible }
.gs-ico { display:block }
@keyframes gs-swap { from { opacity:.6; filter:blur(2px) } }
@media (prefers-reduced-motion: reduce) {
  .gs-trigger, .gs-chev, .gs-menu, .gs-pill, .gs-opt { transition:none !important }
  .gs-trigger:active:not(:disabled) { transform:none }
  .gs-label[data-swap] { animation:none }
  .gs-menu { transform:none }
}
</style>
