import type { CortaController, TranscribeFile } from './subtitle-types'

export type CortaAssets = {
  mountCorta: (root: HTMLElement) => CortaController
  transcribeFile: TranscribeFile
}
const assetName = /^assets\/[\w.-]+\.(?:css|js)$/
export async function loadCortaAssets(base: string, withStyles = false): Promise<CortaAssets> {
  const entry = await $fetch<{ js: string; css: string[] }>(base + 'studio-entry.json', { timeout: 8000 })
  // A entrada do Corta não tem folha própria (o Estúdio de legendas traz a dele),
  // então a lista de CSS pode vir vazia: basta ser uma lista de caminhos válidos.
  if (!assetName.test(entry.js) || !entry.js.endsWith('.js') || !Array.isArray(entry.css) || entry.css.some(path => !assetName.test(path) || !path.endsWith('.css'))) throw Error('Invalid studio assets')
  if (withStyles) await Promise.all(entry.css.map(path => {
    const url = new URL(base + path, location.origin).href
    const current = Array.from(document.querySelectorAll<HTMLLinkElement>('link[data-corta-css]')).find(link => link.href === url)
    if (current?.sheet) return Promise.resolve()
    return new Promise<void>((resolve, reject) => {
      const link = current ?? document.createElement('link')
      const timer = window.setTimeout(() => reject(Error('Studio stylesheet timeout')), 8000)
      link.addEventListener('load', () => { window.clearTimeout(timer); resolve() }, { once: true })
      link.addEventListener('error', () => { window.clearTimeout(timer); reject(Error('Studio stylesheet unavailable')) }, { once: true })
      if (!current) { link.rel = 'stylesheet'; link.href = url; link.dataset.cortaCss = ''; document.head.append(link) }
    })
  }))
  const url = new URL(base + entry.js, location.origin).href
  return import(/* @vite-ignore */ url) as Promise<CortaAssets>
}
