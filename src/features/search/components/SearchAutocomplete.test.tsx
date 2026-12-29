// @vitest-environment jsdom
import { act } from 'react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { SearchAutocomplete } from '@/features/search/components/SearchAutocomplete'
import { SEARCH_DELAY_MS } from '@/features/search/lib/searchSettings'
import { searchMovies, TmdbApiError } from '@/services/tmdb'
import { movie } from '@/test/fixtures'
import { advanceTime, render } from '@/test/render'

vi.mock('@/services/tmdb', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/tmdb')>()),
  searchMovies: vi.fn(),
}))

const setInputValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set

async function openSearch(text: string) {
  const { container, router } = await render(<SearchAutocomplete />)
  const input = container.querySelector('input') as HTMLInputElement

  const type = async (value: string) => {
    await act(async () => {
      setInputValue?.call(input, value)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }
  const press = (key: string) =>
    act(async () => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    })

  await act(async () => input.focus())
  await type(text)
  await advanceTime(SEARCH_DELAY_MS)
  await advanceTime(50)

  return {
    container,
    input,
    type,
    press,
    options: () => [...container.querySelectorAll('[role=option]')],
    highlighted: () =>
      document.getElementById(input.getAttribute('aria-activedescendant') ?? '') ?? undefined,
    isExpanded: () => input.getAttribute('aria-expanded') === 'true',
    path: () => router.state.location.pathname + router.state.location.search,
  }
}

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {}
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.mocked(searchMovies).mockResolvedValue({
    page: 1,
    results: [1, 2, 3].map((id) => movie(id)),
    total_pages: 1,
    total_results: 3,
  })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('SearchAutocomplete', () => {
  it('goes through every option with the arrows, telling screen readers which one is on', async () => {
    const { press, options, highlighted } = await openSearch('matrix')
    expect(options()).toHaveLength(4)
    expect(highlighted()).toBeUndefined()

    for (const option of options()) {
      await press('ArrowDown')
      expect(highlighted()).toBe(option)
      expect(option.getAttribute('aria-selected')).toBe('true')
    }

    await press('ArrowDown')
    expect(highlighted()).toBe(options()[0])

    await press('ArrowUp')
    expect(highlighted()).toBe(options()[3])
  })

  it('opens the highlighted movie with Enter', async () => {
    const { press, path, isExpanded } = await openSearch('matrix')

    await press('ArrowDown')
    await press('ArrowDown')
    await press('Enter')

    expect(path()).toBe('/movie/2')
    expect(isExpanded()).toBe(false)
  })

  it('opens the search page with Enter when no movie is highlighted', async () => {
    const { press, path, isExpanded } = await openSearch(' matrix ')

    await press('Enter')

    expect(path()).toBe('/search?q=matrix')
    expect(isExpanded()).toBe(false)
  })

  it('opens a movie, and every result, with a click', async () => {
    const { options, path } = await openSearch('matrix')
    const [, second, , all] = options() as HTMLElement[]

    await act(async () => all.click())
    expect(path()).toBe('/search?q=matrix')

    await act(async () => second.click())
    expect(path()).toBe('/movie/2')
  })

  it('closes when the focus leaves it, forgetting the highlighted movie', async () => {
    const { input, press, isExpanded, highlighted } = await openSearch('matrix')
    await press('ArrowDown')
    expect(isExpanded()).toBe(true)

    await act(async () => input.blur())
    expect(isExpanded()).toBe(false)

    await act(async () => input.focus())
    expect(isExpanded()).toBe(true)
    expect(highlighted()).toBeUndefined()
  })

  it('keeps the list out of the Tab order, as browsers let the focus stop at areas that scroll', async () => {
    const { container } = await openSearch('matrix')

    expect(container.querySelector('[role=listbox]')?.getAttribute('tabindex')).toBe('-1')
  })

  it('does not pick movies it is not showing', async () => {
    const { container, type, press, highlighted, path } = await openSearch('matrix')

    await type('m')
    await press('ArrowDown')
    await press('Enter')

    expect(container.textContent).toContain('Digite pelo menos 2 letras.')
    expect(highlighted()).toBeUndefined()
    expect(path()).toBe('/')
  })

  it('says why when the search fails', async () => {
    vi.mocked(searchMovies).mockRejectedValue(new TmdbApiError('Verifique sua conexão.'))
    const { container } = await openSearch('matrix')
    await advanceTime(5000)

    expect(container.textContent).toContain('Verifique sua conexão.')
  })
})
