export type ThemeMode = 'dark' | 'light'
export type ThemePreference = ThemeMode | 'system'

export function getSystemTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function resolveTheme(preference: ThemePreference): ThemeMode {
  if (preference === 'system') return getSystemTheme()
  return preference
}

// Same as --bg in index.css.
const THEME_COLORS: Record<ThemeMode, string> = { dark: '#180a10', light: '#ffffff' }

export function applyThemeClass(mode: ThemeMode) {
  const root = document.documentElement
  root.classList.remove('dark', 'light')
  root.classList.add(mode === 'light' ? 'light' : 'dark')

  // index.html starts with one theme-color per system scheme. Once a theme is chosen, both get its
  // color, so the browser bar and the installed app's title bar match the page.
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute('content', THEME_COLORS[mode]))
}
