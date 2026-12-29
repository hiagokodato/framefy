import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  formatCount,
  formatRating,
  formatReleaseDate,
  formatRuntime,
  formatTitleWithYear,
  getReleaseYear,
  isUnreleased,
} from '@/utils/movie'

describe('getReleaseYear', () => {
  it('takes the year from the release date', () => {
    expect(getReleaseYear('2024-05-01')).toBe('2024')
  })

  it('returns null when the date is unknown', () => {
    expect(getReleaseYear('')).toBeNull()
    expect(getReleaseYear(undefined)).toBeNull()
  })
})

describe('formatTitleWithYear', () => {
  it('tells apart movies with the same title', () => {
    expect(formatTitleWithYear('Duna', '1984-12-14')).toBe('Duna (1984)')
    expect(formatTitleWithYear('Duna', '2021-09-15')).toBe('Duna (2021)')
  })

  it('shows only the title when the date is unknown', () => {
    expect(formatTitleWithYear('Duna', '')).toBe('Duna')
    expect(formatTitleWithYear('Duna', undefined)).toBe('Duna')
  })
})

describe('formatReleaseDate', () => {
  it('shows the day of the release, not the day before', () => {
    expect(formatReleaseDate('2024-05-01', 'short')).toBe('01/05/2024')
  })

  it('writes the month as a word by default', () => {
    expect(formatReleaseDate('2024-05-01')).toBe('1 de mai. de 2024')
  })

  it('returns null when the date is unknown', () => {
    expect(formatReleaseDate('')).toBeNull()
    expect(formatReleaseDate(undefined)).toBeNull()
  })
})

describe('isUnreleased', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 28, 15, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('is true for a release after today', () => {
    expect(isUnreleased('2026-12-29')).toBe(true)
  })

  it('is false for a release today or earlier', () => {
    expect(isUnreleased('2026-12-28')).toBe(false)
    expect(isUnreleased('2025-01-01')).toBe(false)
  })

  it('is true for tomorrow late at night, when it is already tomorrow in UTC', () => {
    vi.setSystemTime(new Date(2026, 11, 28, 22, 30))

    expect(isUnreleased('2026-12-29')).toBe(true)
  })

  it('is false when the date is unknown', () => {
    expect(isUnreleased('')).toBe(false)
    expect(isUnreleased(undefined)).toBe(false)
  })
})

describe('formatRating', () => {
  it('always shows one decimal, with a comma', () => {
    expect(formatRating(8)).toBe('8,0')
    expect(formatRating(7.25)).toBe('7,3')
    expect(formatRating(6.04)).toBe('6,0')
  })
})

describe('formatCount', () => {
  it('uses the singular only for one', () => {
    expect(formatCount(1, 'filme', 'filmes')).toBe('1 filme')
    expect(formatCount(0, 'filme', 'filmes')).toBe('0 filmes')
    expect(formatCount(2, 'filme', 'filmes')).toBe('2 filmes')
  })

  it('separates thousands with a dot', () => {
    expect(formatCount(10_000, 'filme', 'filmes')).toBe('10.000 filmes')
  })

  it('stops counting above ten thousand', () => {
    expect(formatCount(10_001, 'filme', 'filmes')).toBe('Mais de 10 mil filmes')
  })
})

describe('formatRuntime', () => {
  it.each([
    [135, '2h 15min'],
    [120, '2h'],
    [61, '1h 1min'],
    [45, '45min'],
  ])('writes %i minutes as %s', (runtime, text) => {
    expect(formatRuntime(runtime)).toBe(text)
  })

  it.each([0, -10, null, undefined])('returns null for a runtime of %o', (runtime) => {
    expect(formatRuntime(runtime)).toBeNull()
  })
})
