import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getUpcomingPremiere } from '@/features/movies/lib/getUpcomingPremiere'
import type { MovieDetailsResponse } from '@/types/tmdb/movie'

type CountryReleases = NonNullable<MovieDetailsResponse['release_dates']>['results'][number]

// TMDB release types: 1 premiere event, 2 limited, 3 theatrical, 4 digital, 5 physical, 6 TV.
function brazil(...releases: [type: number, date: string][]): CountryReleases {
  return {
    iso_3166_1: 'BR',
    release_dates: releases.map(([type, date]) => ({
      type,
      release_date: `${date}T00:00:00.000Z`,
    })),
  }
}

function details(releaseDate: string, countries?: CountryReleases[]): MovieDetailsResponse {
  return {
    release_date: releaseDate,
    release_dates: countries && { results: countries },
  } as MovieDetailsResponse
}

describe('getUpcomingPremiere', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 28, 15, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns the first date the movie opens in Brazil', () => {
    const movie = details('2026-10-01', [brazil([3, '2027-02-12'], [2, '2027-01-20'])])

    expect(getUpcomingPremiere(movie)).toBe('2027-01-20')
  })

  it('counts digital releases but not premiere events, discs or TV', () => {
    const movie = details('2026-10-01', [
      brazil([1, '2027-01-02'], [5, '2027-01-03'], [6, '2027-01-04'], [4, '2027-03-05']),
    ])

    expect(getUpcomingPremiere(movie)).toBe('2027-03-05')
  })

  it('uses the release date of the movie when there is no date for Brazil', () => {
    const inTheUs = { iso_3166_1: 'US', release_dates: [{ type: 3, release_date: '2027-04-01' }] }

    expect(getUpcomingPremiere(details('2027-05-01', [inTheUs]))).toBe('2027-05-01')
    expect(getUpcomingPremiere(details('2027-05-01'))).toBe('2027-05-01')
    expect(getUpcomingPremiere(details('2027-05-01', [brazil([1, '2027-01-02'])]))).toBe(
      '2027-05-01',
    )
  })

  it('returns nothing once the movie has opened in Brazil', () => {
    const movie = details('2027-01-10', [brazil([2, '2026-12-25'], [3, '2027-01-10'])])

    expect(getUpcomingPremiere(movie)).toBeUndefined()
  })

  it('returns nothing on the opening day', () => {
    expect(getUpcomingPremiere(details('2026-12-28'))).toBeUndefined()
  })

  it('returns nothing when the date is unknown', () => {
    expect(getUpcomingPremiere(details(''))).toBeUndefined()
  })
})
