const collator = new Intl.Collator('pt-BR', { sensitivity: 'base' })
export const directoryKey = (value) => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').trim()
const hostKeys = new Set(['anfitria', 'anfitriao', 'anfitria/anfitriao', 'anfitriao/anfitria'])
export const roleKey = (role) => hostKeys.has(directoryKey(role)) ? 'anfitriao' : directoryKey(role)

export const comparePeople = (a, b) => collator.compare(a.display_name, b.display_name) || collator.compare(a.city || '', b.city || '') || a.id.localeCompare(b.id)
export const distinctRoles = (people) => {
  const labels = new Map()
  for (const p of people) for (const role of p.roles) {
    const key = roleKey(role)
    if (!key || labels.has(key)) continue
    labels.set(key, key === 'anfitriao' ? 'Anfitriões' : key === 'agente cultural' ? 'Agentes culturais' : role)
  }
  return [...labels.entries()].sort((a, b) => collator.compare(a[1], b[1]))
}
