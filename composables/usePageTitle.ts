// Título da aba em um lugar só: a página passa o nome em PT e o mesmo nome em EN,
// e o sufixo da marca segue o idioma escolhido (Observatório do Vulcão / Vulcao
// Observatory). Antes cada página fixava o sufixo, então páginas em português
// apareciam com o nome em inglês e vice-versa.
export function usePageTitle(pt: string, en: string) {
  const { locale } = useLocale()
  useHead({
    title: () => `${locale.value === 'en' ? en : pt} · ${locale.value === 'en' ? 'Vulcao Observatory' : 'Observatório do Vulcão'}`,
  })
}
