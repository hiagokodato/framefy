import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  fetchMovieSummary,
  fetchNowPlayingMovies,
  fetchOriginalVideos,
} from '@/services/tmdb/movies.service'
import { movie } from '@/test/fixtures'
import type { MovieDetails } from '@/types/tmdb/movie'

const { get } = vi.hoisted(() => ({ get: vi.fn() }))

vi.mock('@/services/tmdb/client', () => ({ getTmdbClient: () => ({ get }) }))

describe('fetchNowPlayingMovies', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 28, 15, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('lists what is in Brazilian theaters, without movies that open later', async () => {
    get.mockResolvedValueOnce({
      data: {
        page: 1,
        results: [
          movie(1, { release_date: '2026-12-20' }),
          movie(2, { release_date: '2027-01-08' }),
        ],
        total_pages: 1,
        total_results: 2,
      },
    })

    const page = await fetchNowPlayingMovies()

    expect(page.results.map(({ id }) => id)).toEqual([1])
    expect(get).toHaveBeenCalledWith('/movie/now_playing', { params: { region: 'BR' } })
  })
})

describe('fetchMovieSummary', () => {
  it('returns the runtime, the genres and where the movie streams in Brazil', async () => {
    const inBrazil = { flatrate: [] }
    get.mockResolvedValueOnce({
      data: {
        runtime: 112,
        genres: [
          { id: 35, name: 'Comédia' },
          { id: 18, name: 'Drama' },
        ],
        'watch/providers': { results: { BR: inBrazil, US: { flatrate: [] } } },
      },
    })

    await expect(fetchMovieSummary(550)).resolves.toEqual({
      runtime: 112,
      genreIds: [35, 18],
      watchOptions: inBrazil,
    })
    expect(get).toHaveBeenCalledWith('/movie/550', {
      params: { append_to_response: 'watch/providers' },
    })
  })
})

describe('fetchOriginalVideos', () => {
  it('asks for videos in the original language of the movie and of each country it is from', async () => {
    get.mockResolvedValueOnce({ data: { results: [] } })
    const details = { ...movie(7), original_language: 'ko', origin_country: ['KR'] } as MovieDetails

    await fetchOriginalVideos(details)

    expect(get).toHaveBeenCalledWith('/movie/7/videos', {
      params: { include_video_language: 'ko,ko-KR' },
    })
  })
})
