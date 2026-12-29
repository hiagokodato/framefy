import { describe, expect, it } from 'vitest'

import { sumWatchTotals } from '@/features/recap/lib/watchTotals'
import { diaryEntry, savedMovie } from '@/test/fixtures'
import type { MovieSummary } from '@/types/tmdb/movie'

function summary(runtime: number | null, ...genreNames: string[]): MovieSummary {
  return { runtime, genres: genreNames.map((name, id) => ({ id, name })) }
}

describe('sumWatchTotals', () => {
  it('counts the time and the genres of a movie every time it was seen', () => {
    const sessions = [diaryEntry(1), diaryEntry(2), diaryEntry(3, { movie: savedMovie(1) })]
    const summaries = new Map([
      [1, summary(100, 'Drama')],
      [2, summary(90, 'Comédia', 'Drama')],
    ])

    expect(sumWatchTotals(sessions, summaries)).toEqual({
      minutes: 290,
      genres: [
        { name: 'Drama', count: 3 },
        { name: 'Comédia', count: 1 },
      ],
    })
  })

  it('puts genres seen the same number of times in alphabetical order', () => {
    const summaries = new Map([[1, summary(100, 'Terror', 'Ação', 'Épico', 'Drama')]])

    const { genres } = sumWatchTotals([diaryEntry(1)], summaries)

    expect(genres.map(({ name }) => name)).toEqual(['Ação', 'Drama', 'Épico', 'Terror'])
  })

  it('adds nothing for a movie that did not load or has no known runtime', () => {
    const sessions = [diaryEntry(1), diaryEntry(2), diaryEntry(3)]
    const summaries = new Map([
      [1, summary(100, 'Drama')],
      [2, summary(null, 'Drama')],
      [3, undefined],
    ])

    expect(sumWatchTotals(sessions, summaries)).toEqual({
      minutes: 100,
      genres: [{ name: 'Drama', count: 2 }],
    })
  })
})
