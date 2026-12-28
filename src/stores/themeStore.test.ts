// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { ThemeMode } from '@/utils/theme'

const KEY = 'framefy.theme'

// The store reads localStorage when it loads, so each test loads it again after saving what an
// earlier visit would have left there.
async function loadThemeStore(saved?: unknown) {
  if (saved !== undefined) localStorage.setItem(KEY, JSON.stringify(saved))
  vi.resetModules()
  const { useThemeStore } = await import('@/stores/themeStore')
  return useThemeStore
}

function stubSystemTheme(theme: ThemeMode) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-color-scheme: dark)' && theme === 'dark',
    media: query,
  }))
}

beforeEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
})

describe('useThemeStore', () => {
  it('follows the system theme on a first visit', async () => {
    stubSystemTheme('light')

    const store = await loadThemeStore()

    expect(store.getState().preference).toBe('system')
    expect(document.documentElement.className).toBe('light')
  })

  it('keeps the theme chosen on an earlier visit', async () => {
    stubSystemTheme('light')

    const store = await loadThemeStore({ state: { preference: 'dark' }, version: 2 })

    expect(store.getState().preference).toBe('dark')
    expect(document.documentElement.className).toBe('dark')
  })

  it('reads the theme saved by the first version of the site', async () => {
    stubSystemTheme('dark')

    const store = await loadThemeStore({ state: { mode: 'light' }, version: 1 })

    expect(store.getState().preference).toBe('light')
    expect(document.documentElement.className).toBe('light')
    expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual({
      state: { preference: 'light' },
      version: 2,
    })
  })

  it('follows the system when the saved theme cannot be read', async () => {
    stubSystemTheme('dark')

    const store = await loadThemeStore({ state: {}, version: 1 })

    expect(store.getState().preference).toBe('system')
    expect(document.documentElement.className).toBe('dark')
  })

  it('saves the choice for the next visit', async () => {
    stubSystemTheme('dark')
    const store = await loadThemeStore()

    store.getState().setPreference('light')

    expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual({
      state: { preference: 'light' },
      version: 2,
    })
  })
})
