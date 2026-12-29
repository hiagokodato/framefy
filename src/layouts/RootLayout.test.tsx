// @vitest-environment jsdom
import { act } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { RootLayout } from '@/layouts/RootLayout'
import { click, render } from '@/test/render'

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))
  vi.stubGlobal('scrollTo', () => {})
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
})

describe('RootLayout', () => {
  it('closes the mobile menu when the visitor goes back a page', async () => {
    const { container, router } = await render(<RootLayout />, ['/', '/explore'])
    const menu = () => container.querySelector('dialog')

    await click(container, 'Abrir menu')
    expect(menu()?.open).toBe(true)

    await act(() => router.navigate(-1))
    expect(router.state.location.pathname).toBe('/')
    expect(menu()).toBeNull()
  })

  it('moves the focus to the content with the skip link, without adding a page to the history', async () => {
    const { container, router } = await render(<RootLayout />, ['/explore?genres=27'])
    const skipLink = container.querySelector('a[href="#main"]') as HTMLAnchorElement

    await act(async () => skipLink.click())

    expect(document.activeElement?.id).toBe('main')
    expect(router.state.location.hash).toBe('')
  })
})
