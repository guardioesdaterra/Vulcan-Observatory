// Display name for a city. Data keys keep the unaccented "Ibitiura de Minas"; people read the accented name.
export const cityLabel = (c: string) => (c === 'Ibitiura de Minas' ? 'Ibitiúra de Minas' : c)
