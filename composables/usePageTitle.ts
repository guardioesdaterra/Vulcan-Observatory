// Título da aba em um lugar só: a página passa o nome em PT e o mesmo nome em EN
// (texto fixo ou função, quando o nome depende de dados) e o sufixo da marca segue
// o idioma escolhido. Antes cada página fixava o sufixo, então páginas em português
// apareciam com o nome em inglês e vice-versa.
type TitlePart = string | (() => string)

export function usePageTitle(pt: TitlePart, en: TitlePart) {
  const { locale } = useLocale()
  const read = (v: TitlePart) => (typeof v === 'function' ? v() : v)
  useHead({
    title: () => `${read(locale.value === 'en' ? en : pt)} · ${locale.value === 'en' ? 'Vulcao Observatory' : 'Observatório do Vulcão'}`,
  })
}
