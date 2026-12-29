import { describe, expect, it } from 'vitest'

import { matchesFilters } from '@/features/roulette/lib/matchesFilters'
import type { Genre } from '@/types/tmdb/genre'
import type { WatchOptions, WatchProvider } from '@/types/tmdb/provider'

type Filters = Parameters<typeof matchesFilters>[1]

const NO_FILTERS: Filters = {
  maxRuntime: null,
  genreIds: [],
  excludedGenreIds: [],
  providerIds: [],
}

function genre(id: number): Genre {
  return { id, name: `Gênero ${id}` }
}

function provider(id: number): WatchProvider {
  return { provider_id: id, provider_name: `Streaming ${id}`, logo_path: null, display_priority: 1 }
}

describe('matchesFilters', () => {
  it('accepts any movie when no filter is on', () => {
    expect(matchesFilters({ runtime: null, genres: [] }, NO_FILTERS)).toBe(true)
  })

  it('accepts movies up to the longest runtime chosen', () => {
    const filters = { ...NO_FILTERS, maxRuntime: 100 }

    expect(matchesFilters({ runtime: 100, genres: [] }, filters)).toBe(true)
    expect(matchesFilters({ runtime: 101, genres: [] }, filters)).toBe(false)
  })

  it('leaves out movies of unknown runtime when a runtime is chosen', () => {
    const filters = { ...NO_FILTERS, maxRuntime: 120 }

    expect(matchesFilters({ runtime: null, genres: [] }, filters)).toBe(false)
    expect(matchesFilters({ runtime: 0, genres: [] }, filters)).toBe(false)
  })

  it('accepts a movie of any of the chosen genres', () => {
    const filters = { ...NO_FILTERS, genreIds: [27, 35] }

    expect(matchesFilters({ runtime: 90, genres: [genre(18), genre(35)] }, filters)).toBe(true)
    expect(matchesFilters({ runtime: 90, genres: [genre(18)] }, filters)).toBe(false)
  })

  it('leaves out a movie of an excluded genre, even if it also has a chosen one', () => {
    const filters = { ...NO_FILTERS, genreIds: [35], excludedGenreIds: [27] }

    expect(matchesFilters({ runtime: 90, genres: [genre(35), genre(27)] }, filters)).toBe(false)
  })

  it.each<[string, WatchOptions]>([
    ['in a subscription', { flatrate: [provider(8)] }],
    ['for free', { free: [provider(8)] }],
    ['with ads', { ads: [provider(8)] }],
  ])('accepts a movie that is on a chosen service %s', (_, watchOptions) => {
    const filters = { ...NO_FILTERS, providerIds: [337, 8] }

    expect(matchesFilters({ runtime: 90, genres: [], watchOptions }, filters)).toBe(true)
  })

  it('leaves out a movie the chosen services only rent or sell, or do not have', () => {
    const filters = { ...NO_FILTERS, providerIds: [8] }
    const onlyToRent = { rent: [provider(8)], buy: [provider(8)] }
    const elsewhere = { flatrate: [provider(337)] }

    expect(matchesFilters({ runtime: 90, genres: [], watchOptions: onlyToRent }, filters)).toBe(
      false,
    )
    expect(matchesFilters({ runtime: 90, genres: [], watchOptions: elsewhere }, filters)).toBe(
      false,
    )
    expect(matchesFilters({ runtime: 90, genres: [] }, filters)).toBe(false)
  })
})
