type WidgetOptions = {
  sitekey: string
  size: 'flexible'
  appearance: 'interaction-only'
  callback: (token: string) => void
  'expired-callback': () => void
  'error-callback': () => void
}
type Turnstile = {
  ready?: (fn: () => void) => void
  render: (node: Element, opts: WidgetOptions) => string
  reset: (id: string) => void
  remove: (id: string) => void
}
const instance = () => (window as Window & { turnstile?: Turnstile }).turnstile
let loading: Promise<Turnstile> | undefined
export function loadProjectTurnstile() {
  if (loading) return loading
  loading = new Promise<Turnstile>((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout>
    let script: HTMLScriptElement | undefined
    const fail = () => { clearTimeout(timer); script?.remove(); reject(new Error('verification_unavailable')) }
    const loaded = () => {
      const api = instance()
      if (!api) { fail(); return }
      const done = () => { clearTimeout(timer); resolve(api) }
      if (api.ready) api.ready(done); else done()
    }
    timer = setTimeout(fail, 12000)
    if (instance()) { loaded(); return }
    script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = false
    script.onload = loaded; script.onerror = fail
    document.head.appendChild(script)
  }).catch((err) => { loading = undefined; throw err })
  return loading
}
