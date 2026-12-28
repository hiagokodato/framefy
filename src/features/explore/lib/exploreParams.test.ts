import { describe, expect, it } from 'vitest'

import {
  buildExploreSearchParams,
  DEFAULT_SORT,
  getSortOptions,
  parseExploreSearchParams,
  type ExploreFilters,
} from '@/features/explore/lib/exploreParams'

const parse = (query: string) => parseExploreSearchParams(new URLSearchParams(query))

describe('parseExploreSearchParams', () => {
  it('starts with no filters, the most popular first, on page 1', () => {
    expect(parse('')).toEqual({ genreIds: [], sortBy: DEFAULT_SORT, onlyMine: false, page: 1 })
  })

  it('reads every filter of the released tab', () => {
    expect(
      parse('genres=28,12&year=2020&minRating=7&sort=vote_average.desc&mine=1&page=3'),
    ).toEqual({
      genreIds: [28, 12],
      year: 2020,
      minRating: 7,
      sortBy: 'vote_average.desc',
      onlyMine: true,
      page: 3,
    })
  })

  it('drops genre ids that are not positive numbers', () => {
    expect(parse('genres=28,abc,-5,0,,12').genreIds).toEqual([28, 12])
  })

  it('ignores a year, rating or page that is not a positive number', () => {
    expect(parse('year=abc&minRating=-1&page=0')).toEqual(parse(''))
  })

  it('falls back to the default order when the order is unknown', () => {
    expect(parse('sort=title.asc').sortBy).toBe(DEFAULT_SORT)
  })

  it('only accepts an order the tab offers', () => {
    expect(parse('sort=vote_average.desc').sortBy).toBe('vote_average.desc')
    expect(parse('tab=upcoming&sort=vote_average.desc').sortBy).toBe(DEFAULT_SORT)
  })

  it('keeps only the genres and the order on the upcoming tab', () => {
    expect(
      parse('tab=upcoming&genres=27&sort=release_date.asc&year=2020&minRating=7&mine=1&page=2'),
    ).toEqual({ genreIds: [27], sortBy: 'release_date.asc', upcoming: true })
  })
})

describe('buildExploreSearchParams', () => {
  it('writes nothing for the default filters', () => {
    expect(
      buildExploreSearchParams({ genreIds: [], sortBy: DEFAULT_SORT, page: 1 }).toString(),
    ).toBe('')
  })

  it('writes the upcoming tab and what is chosen on it', () => {
    expect(
      buildExploreSearchParams({
        genreIds: [27, 53],
        sortBy: 'release_date.asc',
        upcoming: true,
      }).toString(),
    ).toBe('tab=upcoming&genres=27%2C53&sort=release_date.asc')
  })

  it.each<ExploreFilters>([
    {
      genreIds: [28, 12],
      year: 2020,
      minRating: 7,
      sortBy: 'vote_average.desc',
      onlyMine: true,
      page: 3,
    },
    { genreIds: [], sortBy: DEFAULT_SORT, onlyMine: false, page: 1 },
    { genreIds: [27], sortBy: 'release_date.asc', upcoming: true },
  ])('writes filters that read back the same: %o', (filters) => {
    expect(parseExploreSearchParams(buildExploreSearchParams(filters))).toEqual(filters)
  })
})

describe('getSortOptions', () => {
  it('offers the default order on both tabs', () => {
    expect(getSortOptions().map((option) => option.value)).toContain(DEFAULT_SORT)
    expect(getSortOptions(true).map((option) => option.value)).toContain(DEFAULT_SORT)
  })

  it('does not offer the best rated order for movies that are not out yet', () => {
    expect(getSortOptions().map((option) => option.value)).toContain('vote_average.desc')
    expect(getSortOptions(true).map((option) => option.value)).not.toContain('vote_average.desc')
  })
})
