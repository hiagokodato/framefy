// @vitest-environment jsdom
import { act } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useThemeMode } from '@/hooks/useThemeMode'
import { useThemeStore } from '@/stores/themeStore'
import { render } from '@/test/render'

const systemTheme = Object.assign(new EventTarget(), { matches: false })

function setSystemTheme(theme: 'dark' | 'light') {
  systemTheme.matches = theme === 'dark'
  systemTheme.dispatchEvent(new Event('change'))
}

function Theme() {
  return useThemeMode()
}

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => systemTheme)
  setSystemTheme('light')
})

describe('useThemeMode', () => {
  it('follows the system theme while the page is open', async () => {
    useThemeStore.setState({ preference: 'system' })
    const { container } = await render(<Theme />)
    expect(container.textContent).toBe('light')

    act(() => setSystemTheme('dark'))
    expect(container.textContent).toBe('dark')
  })

  it('keeps the theme the visitor chose', async () => {
    useThemeStore.setState({ preference: 'light' })
    const { container } = await render(<Theme />)

    act(() => setSystemTheme('dark'))
    expect(container.textContent).toBe('light')
  })
})
