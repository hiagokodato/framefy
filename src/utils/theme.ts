export type ThemeMode = 'dark' | 'light'
export type ThemePreference = ThemeMode | 'system'

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)'

export function getSystemTheme(): ThemeMode {
  return window.matchMedia(DARK_SCHEME_QUERY).matches ? 'dark' : 'light'
}

export function subscribeToSystemTheme(onChange: () => void) {
  const media = window.matchMedia(DARK_SCHEME_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export function resolveTheme(preference: ThemePreference): ThemeMode {
  if (preference === 'system') return getSystemTheme()
  return preference
}

const THEME_COLORS: Record<ThemeMode, string> = { dark: '#180a10', light: '#ffffff' }

export function applyThemeClass(mode: ThemeMode) {
  const root = document.documentElement
  root.classList.remove('dark', 'light')
  root.classList.add(mode)

  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute('content', THEME_COLORS[mode]))
}
