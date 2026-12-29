// @vitest-environment jsdom
import { act } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { RoulettePage } from '@/pages/roulette/RoulettePage'
import { useRouletteStore } from '@/stores/rouletteStore'
import { useWatchlistStore } from '@/stores/watchlistStore'
import { savedMovie } from '@/test/fixtures'
import { render } from '@/test/render'

vi.mock('@/services/tmdb', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/tmdb')>()),
  fetchMovieDetails: () => new Promise(() => {}),
}))

describe('RoulettePage', () => {
  it('keeps the drawn movie on the page when it was the last one of the list', async () => {
    useWatchlistStore.setState({ items: [savedMovie(1)] })
    useRouletteStore.setState({ winner: savedMovie(1) })
    const { container } = await render(<RoulettePage />)
    const titles = () => [...container.querySelectorAll('h2')]
    const drawn = titles().find((title) => title.textContent === 'Filme 1')
    expect(drawn).toBeDefined()

    await act(async () => useWatchlistStore.getState().remove(1))

    expect(titles().map((title) => title.textContent)).toEqual(['Sua lista está vazia', 'Filme 1'])
    expect(titles()[1]).toBe(drawn)
  })
})
