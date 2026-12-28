import { QueryClient } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchMoviesPage } from '@/features/movies/lib/fetchMoviesPage'
import { discoverMovies, fetchComingToBrazilIds } from '@/services/tmdb'
import { movie } from '@/test/fixtures'
import type { DiscoverFilters } from '@/types/tmdb/discover'

vi.mock('@/services/tmdb', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/tmdb')>()),
  discoverMovies: vi.fn(),
  fetchComingToBrazilIds: vi.fn(),
}))

const released: DiscoverFilters = { genreIds: [], sortBy: 'popularity.desc' }

beforeEach(() => {
  vi.mocked(discoverMovies).mockResolvedValue({
    page: 1,
    results: [movie(1), movie(2), movie(3)],
    total_pages: 4,
    total_results: 80,
  })
  vi.mocked(fetchComingToBrazilIds).mockResolvedValue([2])
})

describe('fetchMoviesPage', () => {
  it('leaves out of released lists the movies that have not opened in Brazil yet', async () => {
    const page = await fetchMoviesPage(new QueryClient(), released)

    expect(page.results.map(({ id }) => id)).toEqual([1, 3])
    expect(page.total_results).toBe(79)
    expect(discoverMovies).toHaveBeenCalledWith(released)
  })

  it('shows the whole page when the list of movies coming to Brazil fails to load', async () => {
    vi.mocked(fetchComingToBrazilIds).mockRejectedValue(new Error('TMDB fora do ar'))

    const page = await fetchMoviesPage(new QueryClient(), released)

    expect(page.results.map(({ id }) => id)).toEqual([1, 2, 3])
  })

  it('shows upcoming lists as they come', async () => {
    const upcoming = { ...released, upcoming: true }

    const page = await fetchMoviesPage(new QueryClient(), upcoming)

    expect(page.results.map(({ id }) => id)).toEqual([1, 2, 3])
    expect(discoverMovies).toHaveBeenCalledWith(upcoming)
    expect(fetchComingToBrazilIds).not.toHaveBeenCalled()
  })
})
