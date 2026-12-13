export type Locale = 'pt' | 'en'

// Portuguese is the source language; the server renders pt and most visits stay pt.
// The English dictionaries (~44 kB gzip) load on demand the first time English is needed,
// so they no longer ship inside the entry bundle that every page downloads.
type Dict = Record<string, string>
let pending: Promise<Dict> | undefined
const loadEnglish = (): Promise<Dict> => {
  // A failed fetch must not stick: reset so the next English request retries from scratch.
  if (!pending) {
    pending = Promise.all([import('~/content/i18n'), import('~/content/i18n-layout'), import('~/content/i18n-lugar')])
      .then(([main, layout, lugar]) => ({ ...lugar.LUGAR_EN, ...layout.LAYOUT_EN, ...main.EN }))
      .catch((e) => { pending = undefined; throw e })
  }
  return pending
}

// Latest click wins: a slow dictionary load must never override a locale the user picked after asking for English.
let lastRequest: Locale = 'pt'

export function useLocale() {
  const locale = useState<Locale>('locale', () => 'pt')
  const dict = useState<Dict | null>('locale-en-dict', () => null)
  const t = (pt: string): string => (locale.value === 'en' ? (dict.value?.[pt] ?? pt) : pt)
  const setLocale = (l: Locale) => {
    lastRequest = l
    if (l === 'en' && !dict.value) {
      // Keep pt on screen until the dictionary arrives, then swap in one update.
      void loadEnglish()
        .then((d) => { dict.value = d; if (lastRequest === 'en') apply('en') })
        .catch(() => {})
      return
    }
    apply(l)
  }
  const apply = (l: Locale) => {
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
