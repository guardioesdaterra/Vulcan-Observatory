export const THEME_KEY = 'vo-theme'
export const THEME_DEFAULT = 'dark' as const
export type ThemeChoice = 'light' | 'dark' | 'auto'
export function normalizeTheme(value: string | null | undefined): ThemeChoice {
  return value === 'light' || value === 'auto' ? value : THEME_DEFAULT
}
