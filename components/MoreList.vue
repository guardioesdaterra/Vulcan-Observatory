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
  props: { tag: { type: String, default: 'ul' }, n: { type: Number, default: 6 } },
  setup(props, { slots, attrs }) {
    const { t } = useLocale()
    // scoped styles of the parent must reach the list element, which is not the component's single root
    const sid = (getCurrentInstance()?.parent?.type as any)?.__scopeId as string | undefined
    const open = ref(false)
    const root = ref<HTMLElement | null>(null)
    const route = useRoute()
    const reveal = () => {
      if (open.value || !route.hash || !root.value) return
      let id = route.hash.slice(1); try { id = decodeURIComponent(id) } catch {}
      const el = document.getElementById(id)
      if (el && root.value.contains(el)) open.value = true
    }
    onMounted(reveal)
    watch(() => route.hash, () => nextTick(reveal))
    const toggle = () => {
      const was = open.value
      open.value = !was
      if (was && root.value) { const r = root.value.getBoundingClientRect(); if (r.top < 90) scrollTo({ top: scrollY + r.top - 110, behavior: 'smooth' }) }
    }
    return () => {
      const items = flat(slots.default?.() ?? [])
      const extra = items.length - props.n
      const kids = items.map((v, i) => (i >= props.n && !open.value ? cloneVNode(v, { class: 'ml-x' }) : v))
      const list = h(props.tag, { ...attrs, ...(sid ? { [sid]: '' } : {}), ref: root, class: [attrs.class, 'ml', { 'ml-open': open.value }] }, kids)
      if (extra <= 0) return list
      return h(Fragment, [list, h('div', { class: 'ml-m' }, [
        h('button', { type: 'button', class: 'btn line ml-b', 'aria-expanded': String(open.value), onClick: toggle }, [
          open.value ? t('Ver menos') : t('Ver mais'),
          h('span', { class: 'mono ml-c' }, open.value ? '' : ` +${extra}`),
        ]),
      ])])
    }
  },
})
</script>
