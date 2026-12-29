// @vitest-environment jsdom
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { FavoritesPage } from '@/pages/favorites/FavoritesPage'
import { fetchComingToBrazilIds, fetchRecommendations, TmdbApiError } from '@/services/tmdb'
import { useDiaryStore } from '@/stores/diaryStore'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { useWatchlistStore } from '@/stores/watchlistStore'
import { diaryEntry, movie, savedMovie } from '@/test/fixtures'
import { advanceTime, click, render } from '@/test/render'
import type { Movie } from '@/types/tmdb/movie'

vi.mock('@/services/tmdb', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/tmdb')>()),
  fetchComingToBrazilIds: vi.fn(),
  fetchRecommendations: vi.fn(),
}))

const RECOMMENDED = '/favorites?tab=recommended'

const recommendations: Record<number, Movie[]> = {
  1: [movie(10, { vote_average: 7 }), movie(11, { vote_average: 8 })],
  2: [movie(12, { vote_average: 6 }), movie(11, { vote_average: 8 })],
}

const titles = (container: HTMLElement) =>
  [...container.querySelectorAll('h3')].map((title) => title.textContent)

const link = (container: HTMLElement, name: string) =>
  [...container.querySelectorAll('a')].find((element) => element.textContent === name)

async function open(url: string) {
  const page = await render(<FavoritesPage />, [url])
  await advanceTime(5000)
  return page
}

beforeEach(() => {
  vi.useFakeTimers()
  useFavoritesStore.setState({ items: [savedMovie(1), savedMovie(2)] })
  useWatchlistStore.setState({ items: [] })
  useDiaryStore.setState({ entries: [] })
  vi.mocked(fetchComingToBrazilIds).mockResolvedValue([])
  vi.mocked(fetchRecommendations).mockImplementation(async (id) => recommendations[id] ?? [])
})

afterEach(() => {
  vi.useRealTimers()
})

describe('FavoritesPage', () => {
  it('goes from the saved movies to the recommended ones and back with the tabs', async () => {
    const { container, router } = await open('/favorites')
    expect(titles(container)).toEqual(['Filme 1', 'Filme 2'])
    expect(fetchRecommendations).not.toHaveBeenCalled()

    await act(async () => link(container, 'Recomendados')?.click())
    await advanceTime(1000)
    expect(router.state.location.search).toBe('?tab=recommended')
    expect(titles(container)).toEqual(['Filme 11', 'Filme 10', 'Filme 12'])

    await act(async () => link(container, 'Salvos')?.click())
    expect(router.state.location.search).toBe('')
    expect(titles(container)).toEqual(['Filme 1', 'Filme 2'])
  })

  it('tells which favorites each recommendation comes from', async () => {
    const { container } = await open(RECOMMENDED)

    const reasons = [...container.querySelectorAll('li > p')].map((reason) => reason.textContent)
    expect(reasons).toEqual([
      'Por causa de Filme 1 e Filme 2',
      'Por causa de Filme 1',
      'Por causa de Filme 2',
    ])
  })

  it('leaves out what was already seen or saved, and what did not open in Brazil yet', async () => {
    useFavoritesStore.setState({ items: [savedMovie(1), savedMovie(2)] })
    useWatchlistStore.setState({ items: [savedMovie(10)] })
    useDiaryStore.setState({ entries: [diaryEntry(1, { movie: savedMovie(12) })] })
    vi.mocked(fetchComingToBrazilIds).mockResolvedValue([13])
    vi.mocked(fetchRecommendations).mockImplementation(async (id) =>
      id === 1 ? [movie(2), movie(10), movie(11)] : [movie(12), movie(13)],
    )

    const { container } = await open(RECOMMENDED)

    expect(titles(container)).toEqual(['Filme 11'])
  })

  it('still recommends when the list of movies coming to Brazil does not load', async () => {
    vi.mocked(fetchComingToBrazilIds).mockRejectedValue(new Error('TMDB fora do ar'))

    const { container } = await open(RECOMMENDED)

    expect(titles(container)).toEqual(['Filme 11', 'Filme 10', 'Filme 12'])
  })

  it('keeps a movie in place after it is saved, so a tap by mistake can be undone', async () => {
    const { container } = await open(RECOMMENDED)

    await click(container, 'Adicionar aos favoritos')
    await advanceTime(1000)

    expect(useFavoritesStore.getState().has(11)).toBe(true)
    expect(titles(container)).toEqual(['Filme 11', 'Filme 10', 'Filme 12'])

    await click(container, 'Remover dos favoritos')
    expect(useFavoritesStore.getState().has(11)).toBe(false)
  })

  it('shows what it could load when a favorite fails, and tries only that one again', async () => {
    vi.mocked(fetchRecommendations).mockImplementation(async (id) => {
      if (id === 2) throw new Error('TMDB fora do ar')
      return recommendations[id]
    })
    const { container } = await open(RECOMMENDED)
    expect(titles(container)).toEqual(['Filme 11', 'Filme 10'])
    expect(container.textContent).toContain('Um dos seus favoritos não carregou')

    vi.mocked(fetchRecommendations)
      .mockClear()
      .mockImplementation(async (id) => recommendations[id])
    await click(container, 'Tentar de novo')
    await advanceTime(1000)

    expect(vi.mocked(fetchRecommendations).mock.calls).toEqual([[2]])
    expect(titles(container)).toEqual(['Filme 11', 'Filme 10', 'Filme 12'])
    expect(container.textContent).not.toContain('não carregou')
  })

  it('says that nothing loaded when every favorite fails', async () => {
    vi.mocked(fetchRecommendations).mockRejectedValue(new TmdbApiError('Sem conexão.'))

    const { container } = await open(RECOMMENDED)

    expect(container.textContent).toContain('As recomendações não carregaram')
    expect(container.textContent).toContain('Sem conexão.')
  })

  it('keeps the recommendations on the page when an update of them fails', async () => {
    const { container } = await open(RECOMMENDED)
    await advanceTime(61 * 60 * 1000)
    vi.mocked(fetchRecommendations).mockClear().mockRejectedValue(new Error('TMDB fora do ar'))

    await act(async () => {
      window.dispatchEvent(new Event('offline'))
      window.dispatchEvent(new Event('online'))
    })
    await advanceTime(5000)

    expect(fetchRecommendations).toHaveBeenCalled()
    expect(titles(container)).toEqual(['Filme 11', 'Filme 10', 'Filme 12'])
    expect(container.querySelector('[role="alert"]')).toBeNull()
  })

  it('does not ask to try again for a favorite that TMDB removed', async () => {
    vi.mocked(fetchRecommendations).mockImplementation(async (id) => {
      if (id === 2) throw new TmdbApiError('Não encontrado.', { status: 404 })
      return recommendations[id]
    })

    const { container } = await open(RECOMMENDED)

    expect(titles(container)).toEqual(['Filme 11', 'Filme 10'])
    expect(container.querySelector('[role="alert"]')).toBeNull()
  })

  it('uses only the latest favorites when there are many', async () => {
    const items = Array.from({ length: 45 }, (_, index) => savedMovie(100 + index))
    useFavoritesStore.setState({ items })

    const { container } = await open(RECOMMENDED)

    const asked = vi.mocked(fetchRecommendations).mock.calls.map(([id]) => id)
    expect(asked).toEqual(items.slice(0, 30).map((item) => item.id))
    expect(container.textContent).toContain('seus 30 favoritos mais recentes')
  })

  it('says so when there is nothing new to recommend', async () => {
    vi.mocked(fetchRecommendations).mockResolvedValue([movie(1), movie(2)])

    const { container } = await open(RECOMMENDED)

    expect(container.querySelector('h2')?.textContent).toBe('Nada novo por enquanto')
  })

  it('explains how to get recommendations when there are no favorites', async () => {
    useFavoritesStore.setState({ items: [] })

    const { container } = await open(RECOMMENDED)

    expect(container.querySelector('h2')?.textContent).toBe('Nenhum favorito ainda')
    expect(container.textContent).toContain('as recomendações aparecem aqui')
    expect(fetchRecommendations).not.toHaveBeenCalled()
  })
})
