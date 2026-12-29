import { describe, expect, it } from 'vitest'

import { buildYearRecap, getDiaryYears } from '@/features/recap/lib/yearRecap'
import { diaryEntry, savedMovie } from '@/test/fixtures'

describe('getDiaryYears', () => {
  it('lists each year of the diary once, latest first', () => {
    const diary = [
      diaryEntry(1, { watchedOn: '2025-03-10' }),
      diaryEntry(2, { watchedOn: '2026-01-01' }),
      diaryEntry(3, { watchedOn: '2019-07-20' }),
      diaryEntry(4, { watchedOn: '2026-12-31' }),
    ]

    expect(getDiaryYears(diary)).toEqual(['2026', '2025', '2019'])
  })

  it('has no year for a session without a date', () => {
    expect(getDiaryYears([diaryEntry(1, { watchedOn: null })])).toEqual([])
  })
})

describe('buildYearRecap', () => {
  it('takes the sessions from the first to the last day of the year', () => {
    const diary = [
      diaryEntry(1, { watchedOn: '2025-12-31' }),
      diaryEntry(2, { watchedOn: '2026-01-01' }),
      diaryEntry(3, { watchedOn: '2026-12-31' }),
      diaryEntry(4, { watchedOn: '2027-01-01' }),
      diaryEntry(5, { watchedOn: null }),
    ]

    const { sessions } = buildYearRecap(diary, '2026')

    expect(sessions.map((entry) => entry.id)).toEqual([3, 2])
  })

  it('lists a movie seen twice only once, with the best rating it got', () => {
    const diary = [
      diaryEntry(1, { movie: savedMovie(7), rating: 3 }),
      diaryEntry(2, { movie: savedMovie(7), rating: 5 }),
      diaryEntry(3, { movie: savedMovie(7), rating: null }),
    ]

    const { sessions, movies } = buildYearRecap(diary, '2026')

    expect(sessions).toHaveLength(3)
    expect(movies).toEqual([{ movie: savedMovie(7), rating: 5 }])
  })

  it('puts the best rated movies first, then the ones seen last, then the ones not rated', () => {
    const diary = [
      diaryEntry(1, { rating: null, watchedOn: '2026-12-20' }),
      diaryEntry(2, { rating: 4, watchedOn: '2026-02-10' }),
      diaryEntry(3, { rating: 4, watchedOn: '2026-08-10' }),
      diaryEntry(4, { rating: 4.5, watchedOn: '2026-01-10' }),
    ]

    const { movies } = buildYearRecap(diary, '2026')

    expect(movies.map(({ movie }) => movie.id)).toEqual([4, 3, 2, 1])
  })

  it('counts how many sessions got each rating, from half a star to five', () => {
    const diary = [
      diaryEntry(1, { rating: 0.5 }),
      diaryEntry(2, { rating: 4.5 }),
      diaryEntry(3, { movie: savedMovie(2), rating: 4.5 }),
      diaryEntry(4, { rating: null }),
    ]

    const { ratings } = buildYearRecap(diary, '2026')

    expect(ratings.map(({ stars }) => stars)).toEqual([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5])
    expect(ratings.filter(({ count }) => count > 0)).toEqual([
      { stars: 0.5, count: 1 },
      { stars: 4.5, count: 2 },
    ])
  })

  it('averages only the sessions that were rated', () => {
    const diary = [
      diaryEntry(1, { rating: 5 }),
      diaryEntry(2, { rating: 2 }),
      diaryEntry(3, { rating: null }),
      diaryEntry(4, { rating: 1, watchedOn: '2025-05-05' }),
    ]

    expect(buildYearRecap(diary, '2026').averageRating).toBe(3.5)
    expect(buildYearRecap([diaryEntry(1, { rating: null })], '2026').averageRating).toBeNull()
  })
})
