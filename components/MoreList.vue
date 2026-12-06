<script lang="ts">
import { defineComponent, h, Fragment, Comment, Text, cloneVNode, ref, getCurrentInstance, watch, onMounted, nextTick, type VNode } from 'vue'

// A list or grid that shows the first `n` items and a "Ver mais" button for the rest.
// All items stay in the DOM (extras are hidden with a class), so search, anchors and print keep working.
// If the URL hash points to a hidden item (for example a reference link), the list opens itself.
const flat = (vs: any[]): VNode[] => vs.flatMap((v) => (v.type === Fragment ? flat(v.children as any[]) : [v]))
  .filter((v) => v.type !== Comment && !(v.type === Text && !String(v.children).trim()))

export default defineComponent({
  name: 'MoreList',
  inheritAttrs: false,
  props: { tag: { type: String, default: 'ul' }, n: { type: Number, default: 6 }, step: { type: Number, default: 0 }, lazy: { type: Boolean, default: false } },
  setup(props, { slots, attrs }) {
    const { t } = useLocale()
    // scoped styles of the parent must reach the list element, which is not the component's single root
    const sid = (getCurrentInstance()?.parent?.type as any)?.__scopeId as string | undefined
    const open = ref(false)
    const shown = ref(props.n)
    const total = ref(0)
    const root = ref<HTMLElement | null>(null)
    const route = useRoute()
    const reveal = () => {
      if (!route.hash || !root.value || shown.value >= total.value) return
      let id = route.hash.slice(1); try { id = decodeURIComponent(id) } catch {}
      const el = document.getElementById(id)
      if (el && root.value.contains(el)) { shown.value = total.value; open.value = true }
    }
    onMounted(reveal)
    watch(() => route.hash, () => nextTick(reveal))
    const toggle = () => {
      if (shown.value < total.value) { shown.value = Math.min(total.value, shown.value + (props.step || props.n)); open.value = true; return }
      shown.value = props.n; open.value = false
      if (root.value) { const r = root.value.getBoundingClientRect(); if (r.top < 90) scrollTo({ top: scrollY + r.top - 110, behavior: 'smooth' }) }
    }
    return () => {
      const items = flat(slots.default?.() ?? [])
      total.value = items.length
      const extra = items.length - shown.value
      const all = extra <= 0
      const kids = props.lazy ? items.slice(0, shown.value) : items.map((v, i) => (i >= shown.value ? cloneVNode(v, { class: 'ml-x' }) : v))
      const list = h(props.tag, { ...attrs, ...(sid ? { [sid]: '' } : {}), ref: root, class: [attrs.class, 'ml', { 'ml-open': all }] }, kids)
      if (items.length <= props.n) return list
      return h(Fragment, [list, h('div', { class: 'ml-m' }, [
        h('button', { type: 'button', class: 'btn line ml-b', 'aria-expanded': String(shown.value > props.n), onClick: toggle }, [
          all ? t('Ver menos') : t('Ver mais'),
          h('span', { class: 'mono ml-c' }, all ? '' : ` +${extra}`),
        ]),
      ])])
    }
  },
})
</script>
