import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  discoverMovies,
  fetchComingToBrazilIds,
  fetchMovieGenres,
} from '@/services/tmdb/discover.service'
import { movie } from '@/test/fixtures'
import type { PaginatedResponse } from '@/types/tmdb/common'
import type { DiscoverFilters } from '@/types/tmdb/discover'
import type { Movie } from '@/types/tmdb/movie'

const { get } = vi.hoisted(() => ({ get: vi.fn() }))

vi.mock('@/services/tmdb/client', () => ({ getTmdbClient: () => ({ get }) }))

function page(results: Movie[], overrides: Partial<PaginatedResponse<Movie>> = {}) {
  return { page: 1, results, total_pages: 1, total_results: results.length, ...overrides }
}

// The query parameters of the last request to TMDB.
const sentParams = () => get.mock.lastCall?.[1]?.params

const popular: DiscoverFilters = { genreIds: [], sortBy: 'popularity.desc' }

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 28, 15, 0))
  get.mockResolvedValue({ data: page([]) })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('fetchMovieGenres', () => {
  it('returns the genres of the list TMDB sends', async () => {
    get.mockResolvedValueOnce({ data: { genres: [{ id: 28, name: 'Ação' }] } })

    await expect(fetchMovieGenres()).resolves.toEqual([{ id: 28, name: 'Ação' }])
    expect(get).toHaveBeenCalledWith('/genre/movie/list')
  })
})

describe('discoverMovies', () => {
  it('asks for released movies, the most popular first, by default', async () => {
    await discoverMovies(popular)

    expect(get).toHaveBeenCalledWith('/discover/movie', {
      params: {
        page: 1,
        sort_by: 'popularity.desc',
        include_adult: false,
        'primary_release_date.lte': '2026-12-28',
        'vote_count.gte': 0,
      },
    })
  })

  it('returns the page TMDB sends', async () => {
    const response = page([movie(1)])
    get.mockResolvedValueOnce({ data: response })

    await expect(discoverMovies(popular)).resolves.toEqual(response)
  })

  it('orders released movies by their first release date', async () => {
    await discoverMovies({ ...popular, sortBy: 'release_date.desc' })

    expect(sentParams().sort_by).toBe('primary_release_date.desc')
  })

  it('asks for movies with all the genres, or any of them', async () => {
    await discoverMovies({ ...popular, genreIds: [28, 12] })
    expect(sentParams().with_genres).toBe('28,12')

    await discoverMovies({ ...popular, genreIds: [28, 12], genreMatch: 'any' })
    expect(sentParams().with_genres).toBe('28|12')
  })

  it('leaves out the excluded genres', async () => {
    await discoverMovies({ ...popular, excludedGenreIds: [27, 53] })

    expect(sentParams().without_genres).toBe('27,53')
  })

  it('passes the year, the lowest rating and the page', async () => {
    await discoverMovies({ ...popular, year: 1999, minRating: 7, page: 3 })

    expect(sentParams()).toMatchObject({
      primary_release_year: 1999,
      'vote_average.gte': 7,
      page: 3,
    })
  })

  it('asks only for movies included on the chosen services in Brazil', async () => {
    await discoverMovies({ ...popular, providerIds: [8, 337] })

    expect(sentParams()).toMatchObject({
      watch_region: 'BR',
      with_watch_providers: '8|337',
      with_watch_monetization_types: 'flatrate|free|ads',
    })
  })

  // A movie with few votes can have any rating, so lists that trust the rating ask for more.
  it.each<[string, Partial<DiscoverFilters>, number]>([
    ['the lowest count given', { sortBy: 'vote_average.desc', minVotes: 50 }, 50],
    ['the best rated of all', { sortBy: 'vote_average.desc' }, 5000],
    ['the best rated of a genre', { sortBy: 'vote_average.desc', genreIds: [27] }, 500],
    ['the best rated of a year', { sortBy: 'vote_average.desc', year: 1999 }, 500],
    ['the best rated on chosen services', { sortBy: 'vote_average.desc', providerIds: [8] }, 500],
    ['a lowest rating', { minRating: 7 }, 200],
    ['the newest first', { sortBy: 'release_date.desc' }, 10],
    ['the most popular first', {}, 0],
  ])('asks for a vote count that suits %s', async (_, filters, minVotes) => {
    await discoverMovies({ ...popular, ...filters })

    expect(sentParams()['vote_count.gte']).toBe(minVotes)
  })

  it('asks for movies that open in Brazil from tomorrow on, for the upcoming tab', async () => {
    await discoverMovies({ ...popular, genreIds: [27], sortBy: 'release_date.asc', upcoming: true })

    expect(get).toHaveBeenCalledWith('/discover/movie', {
      params: {
        page: 1,
        sort_by: 'release_date.asc',
        include_adult: false,
        with_genres: '27',
        region: 'BR',
        'release_date.gte': '2026-12-29',
        with_release_type: '2|3|4',
      },
    })
  })

  it('leaves out of the upcoming tab the movies whose release date has passed', async () => {
    get.mockResolvedValueOnce({
      data: page(
        [movie(1, { release_date: '2027-01-15' }), movie(2, { release_date: '2026-12-20' })],
        { total_results: 40 },
      ),
    })

    const result = await discoverMovies({ ...popular, upcoming: true })

    expect(result.results.map(({ id }) => id)).toEqual([1])
    expect(result.total_results).toBe(39)
  })
})

describe('fetchComingToBrazilIds', () => {
  it('collects the movies of every page of releases coming to Brazil', async () => {
    get.mockImplementation(async (_path: string, { params }: { params: { page: number } }) => ({
      data: page(
        [
          movie(params.page * 10, { release_date: '2027-02-01' }),
          movie(params.page * 10 + 1, { release_date: '2027-03-01' }),
        ],
        { page: params.page, total_pages: 3 },
      ),
    }))

    await expect(fetchComingToBrazilIds()).resolves.toEqual([10, 11, 20, 21, 30, 31])
    expect(get.mock.calls.map(([, options]) => options.params.page)).toEqual([1, 2, 3])
    expect(sentParams()).toMatchObject({
      region: 'BR',
      'primary_release_date.lte': '2026-12-28',
      'release_date.gte': '2026-12-29',
    })
  })
})
