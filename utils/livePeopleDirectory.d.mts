type Person = { id: string; display_name: string; city?: string | null; roles: string[] }
export function directoryKey(value: unknown): string
export function roleKey(value: unknown): string
export function comparePeople(a: Person, b: Person): number
export function distinctRoles(people: readonly Person[]): [string,string][]
