// @vitest-environment jsdom
import { act } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { RootLayout } from '@/layouts/RootLayout'
import { BackButton } from '@/pages/movie/BackButton'
import { click, render, renderRoutes } from '@/test/render'

function visitWith(userAgent: string, { installed }: { installed: boolean }) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)
  vi.stubGlobal('matchMedia', (query: string) =>
    Object.assign(new EventTarget(), {
      matches: installed && query === '(display-mode: standalone)',
    }),
  )
}

const backButtons = (container: HTMLElement) =>
  [...container.querySelectorAll('button')].filter((button) => button.textContent === 'Voltar')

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

  it('goes back page by page in the app of an iPhone, up to the home page', async () => {
    visitWith('iPhone', { installed: true })
    const { container, router } = await render(<RootLayout />, ['/', '/explore', '/diary'])

    await click(container, 'Voltar')
    expect(router.state.location.pathname).toBe('/explore')

    await click(container, 'Voltar')
    expect(router.state.location.pathname).toBe('/')
    expect(backButtons(container)).toHaveLength(0)
  })

  it('goes back to the home page when the app of an iPhone opens on another one', async () => {
    visitWith('iPhone', { installed: true })
    const { container, router } = await render(<RootLayout />, ['/explore'])

    await click(container, 'Voltar')

    expect(router.state.location.pathname).toBe('/')
  })

  it.each([
    { place: 'the browser of an iPhone', userAgent: 'iPhone', installed: false },
    { place: 'the app of an Android phone', userAgent: 'Android', installed: true },
    { place: 'the app of a computer', userAgent: 'Windows', installed: true },
  ])('has no back button in $place, which has its own', async ({ userAgent, installed }) => {
    visitWith(userAgent, { installed })
    const { container } = await render(<RootLayout />, ['/', '/explore'])

    expect(backButtons(container)).toHaveLength(0)
  })

  it.each([
    { place: 'the page in a browser', installed: false, parent: 'main' },
    { place: 'the top bar in the app of an iPhone', installed: true, parent: 'header' },
  ])('has the only back button of a movie on $place', async ({ installed, parent }) => {
    visitWith('iPhone', { installed })
    const routes = [
      { element: <RootLayout />, children: [{ path: '/movie/:id', element: <BackButton /> }] },
    ]
    const { container } = await renderRoutes(routes, ['/movie/550'])

    expect(backButtons(container)).toHaveLength(1)
    expect(backButtons(container)[0].closest(parent)).not.toBeNull()
  })
})
