export function personPath(slug: string): string {
  return '/pessoa/' + encodeURIComponent(slug)
}
