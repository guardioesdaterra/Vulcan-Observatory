import { EN } from '~/content/i18n'
import { LAYOUT_EN } from '~/content/i18n-layout'
import { LUGAR_EN } from '~/content/i18n-lugar'

export type Locale = 'pt' | 'en'

// Portuguese is the source language. English comes from a dictionary keyed by the Portuguese text.
// The server renders pt; on the client the saved choice, or the browser language, is applied once Nuxt is ready.
export function useLocale() {
  const locale = useState<Locale>('locale', () => 'pt')
  const t = (pt: string): string => (locale.value === 'en' ? (EN[pt] ?? LAYOUT_EN[pt] ?? LUGAR_EN[pt] ?? pt) : pt)
  const setLocale = (l: Locale) => {
    locale.value = l
    try { localStorage.setItem('vo-lang', l) } catch {}
    if (import.meta.client) document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR'
  }
  return { locale, t, setLocale }
}

export function detectLocale(): Locale {
  try {
    const saved = localStorage.getItem('vo-lang')
    if (saved === 'pt' || saved === 'en') return saved
  } catch {}
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
  return /^pt/i.test(langs[0] ?? '') ? 'pt' : 'en'
}
