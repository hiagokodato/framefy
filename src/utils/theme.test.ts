// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { applyThemeClass, resolveTheme, type ThemeMode } from '@/utils/theme'

import html from '../../index.html?raw'

const htmlMetas = html.match(/<meta name="theme-color"[^>]*>/g) ?? []

// The color index.html gives the browser bar for each system theme, before any theme is chosen.
function htmlThemeColor(theme: ThemeMode) {
  const meta = htmlMetas.find((tag) => tag.includes(`(prefers-color-scheme: ${theme})`))
  return meta?.match(/content="([^"]+)"/)?.[1]
}

const pageThemeColors = () =>
  [...document.querySelectorAll('meta[name="theme-color"]')].map((meta) =>
    meta.getAttribute('content'),
  )

function stubSystemTheme(theme: ThemeMode) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-color-scheme: dark)' && theme === 'dark',
    media: query,
  }))
}

beforeEach(() => {
  document.documentElement.className = 'dark'
  document.head.innerHTML = htmlMetas.join('')
})

describe('applyThemeClass', () => {
  it('puts the class of the theme on the page', () => {
    applyThemeClass('light')
    expect(document.documentElement.className).toBe('light')

    applyThemeClass('dark')
    expect(document.documentElement.className).toBe('dark')
  })

  it('gives the browser bar the color index.html uses for that theme', () => {
    expect(htmlThemeColor('dark')).toMatch(/^#[0-9a-f]{6}$/)
    expect(htmlThemeColor('light')).toMatch(/^#[0-9a-f]{6}$/)

    applyThemeClass('light')
    expect(pageThemeColors()).toEqual([htmlThemeColor('light'), htmlThemeColor('light')])

    applyThemeClass('dark')
    expect(pageThemeColors()).toEqual([htmlThemeColor('dark'), htmlThemeColor('dark')])
  })
})

describe('resolveTheme', () => {
  it('keeps a theme the visitor chose', () => {
    stubSystemTheme('dark')

    expect(resolveTheme('light')).toBe('light')
    expect(resolveTheme('dark')).toBe('dark')
  })

  it('follows the system theme when asked to', () => {
    stubSystemTheme('dark')
    expect(resolveTheme('system')).toBe('dark')

    stubSystemTheme('light')
    expect(resolveTheme('system')).toBe('light')
  })
})
