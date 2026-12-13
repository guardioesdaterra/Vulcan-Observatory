import registry from '~/content/agent-slugs.json'
const byId = registry.active as Record<string, string>
const bySlug = new Map(Object.entries(byId).map(([id, slug]) => [slug, id]))
export const agentPath = (id: string) => (Object.hasOwn(byId, id) ? `/agente/${byId[id]}` : '')
export const agentId = (slug: unknown) => typeof slug === 'string' ? bySlug.get(slug) || '' : ''
export const placeProfileLink = (id: string) => agentPath(id) || { path: '/lugar', query: { id } }
