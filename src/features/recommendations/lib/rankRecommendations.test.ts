import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  rankRecommendations,
  type Recommendation,
} from '@/features/recommendations/lib/rankRecommendations'
import { movie, savedMovie } from '@/test/fixtures'
import type { Movie } from '@/types/tmdb/movie'

const ids = (recommendations: Recommendation[]) => recommendations.map((item) => item.movie.id)

const rated = (id: number, rating: number, votes = 10_000): Movie =>
  movie(id, { vote_average: rating, vote_count: votes })

const from = (favoriteId: number, ...movies: Movie[]) => ({
  favorite: savedMovie(favoriteId),
  movies,
})

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 28, 15, 0))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('rankRecommendations', () => {
  it('puts the best rated movies first, whatever the order TMDB sent', () => {
    const lists = [from(1, rated(10, 6), rated(11, 8.2)), from(2, rated(20, 7.1))]

    expect(ids(rankRecommendations(lists, []))).toEqual([11, 20, 10])
  })

  it('does not trust a high rating that comes from a few votes', () => {
    const lists = [from(1, rated(10, 9.5, 12), rated(11, 7.4, 8000))]

    expect(ids(rankRecommendations(lists, []))).toEqual([11, 10])
  })

  it('moves up a movie that more favorites point to, but not past a much better one', () => {
    const lists = [from(1, rated(10, 7), rated(11, 7.2), rated(12, 8.5)), from(2, rated(10, 7))]

    expect(ids(rankRecommendations(lists, []))).toEqual([12, 10, 11])
  })

  it('lists each movie once, with every favorite it comes from', () => {
    const lists = [from(1, rated(10, 7)), from(2, rated(11, 6)), from(3, rated(10, 7))]

    const [first, second] = rankRecommendations(lists, [])

    expect(first.favorites).toEqual([savedMovie(1), savedMovie(3)])
    expect(second.favorites).toEqual([savedMovie(2)])
  })

  it('leaves out the excluded movies and the ones that did not premiere yet', () => {
    const upcoming = movie(12, { release_date: '2027-03-01' })
    const lists = [from(1, rated(10, 7), rated(11, 7), upcoming)]

    expect(ids(rankRecommendations(lists, [10]))).toEqual([11])
  })

  it('returns nothing when there is nothing to suggest', () => {
    expect(rankRecommendations([], [])).toEqual([])
    expect(rankRecommendations([from(1)], [])).toEqual([])
  })
})
