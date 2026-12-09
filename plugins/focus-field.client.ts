// ?focus=<id>: scroll to a form field by id, focus it and outline it. Used by the admin "Localizar campo" tool.
// Fields without an id get a stable one: <page>-<label>, where page is the first path segment ("inicio" for the home page).
// ?focus=* lists the ids of this page instead.
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)
const label = (el: HTMLElement) => (el.closest('label')?.querySelector('span')?.textContent || el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.getAttribute('name') || (el.id ? '' : '')).trim()
function assign(prefix: string): string[] {
  const els = Array.from(document.querySelectorAll<HTMLElement>('input:not([type=hidden]), select, textarea'))
  const used = new Set(els.map((e) => e.id).filter(Boolean))
  let n = 0
  for (const el of els) {
    if (el.id) continue
    n++
    const base = `${prefix}-${slug(label(el)) || 'campo-' + n}`
    let id = base, k = 2
    while (used.has(id)) id = `${base}-${k++}`
    used.add(id); el.id = id
  }
  return els.map((e) => e.id)
}
function note(text: string, ok: boolean, list?: string[]) {
  const box = document.createElement('div')
  box.setAttribute('role', 'status'); box.setAttribute('data-ff', '1')
  box.style.cssText = 'position:fixed;z-index:99999;left:50%;bottom:20px;transform:translateX(-50%);max-width:min(92vw,40rem);max-height:50vh;overflow:auto;padding:12px 16px;background:#111;color:#fff;border:2px solid ' + (ok ? '#ff5a1f' : '#fff') + ';font:13px/1.4 system-ui,sans-serif'
  box.textContent = text
  if (list) { const ul = document.createElement('div'); ul.style.cssText = 'margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;font-family:monospace;font-size:12px'; for (const i of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = i; b.style.cssText = 'background:none;color:inherit;border:1px solid #888;padding:2px 6px;cursor:pointer'; b.onclick = () => navigator.clipboard?.writeText(i).catch(() => {}); ul.appendChild(b) } box.appendChild(ul) }
  const x = document.createElement('button'); x.type = 'button'; x.textContent = 'Fechar'; x.style.cssText = 'margin-left:12px;background:none;color:inherit;border:1px solid #888;padding:2px 8px;cursor:pointer'; x.onclick = () => box.remove(); box.appendChild(x)
  document.body.appendChild(box)
  if (ok && !list) setTimeout(() => box.remove(), 6000)
}
export default defineNuxtPlugin((nuxtApp) => {
  const want = new URLSearchParams(location.search).get('focus')?.slice(0, 120) || ''
  if (!want) return
  const base = useRuntimeConfig().app.baseURL || '/'
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
  nuxtApp.hook('app:mounted', async () => {
    const path = location.pathname.startsWith(base) ? location.pathname.slice(base.length) : location.pathname.replace(/^\//, '')
    const prefix = slug(path.split('/')[0] || '') || 'inicio'
    for (let i = 0; i < 24; i++) {
      await sleep(i === 0 ? 400 : 250)
      const ids = assign(prefix)
      if (want === '*') { if (ids.length || i > 8) { note(ids.length ? 'Campos desta pagina (clique para copiar o id):' : 'Nenhum campo nesta pagina.', true, ids); return } continue }
      const el = document.getElementById(want)
      if (el && ids.includes(want)) {
        el.closest('details')?.setAttribute('open', '')
        el.scrollIntoView({ block: 'center', behavior: 'smooth' })
        ;(el as HTMLElement).focus({ preventScroll: true })
        el.classList.add('ff-hit')
        const off = () => { el.classList.remove('ff-hit'); el.removeEventListener('blur', off) }
        setTimeout(() => el.addEventListener('blur', off), 600); setTimeout(off, 12000)
        return
      }
    }
    note(`Campo "${want}" nao encontrado nesta pagina. Use ?focus=* para listar os ids daqui.`, false)
  })
})
