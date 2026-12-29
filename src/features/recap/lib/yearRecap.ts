import { sortDiaryEntries } from '@/features/diary/lib/diaryEntries'
import { RATING_STEPS } from '@/features/diary/lib/rating'
import type { DiaryEntry } from '@/types/diary'

export type WatchedMovie = Pick<DiaryEntry, 'movie' | 'rating'>

export type RatingCount = {
  stars: number
  count: number
}

export type YearRecap = {
  sessions: DiaryEntry[]
  movies: WatchedMovie[]
  ratings: RatingCount[]
  averageRating: number | null
}

function getYear({ watchedOn }: DiaryEntry): string | undefined {
  return watchedOn?.slice(0, 4)
}

export function getDiaryYears(diary: DiaryEntry[]): string[] {
  const years = diary.flatMap((entry) => getYear(entry) ?? [])
  return [...new Set(years)].sort().reverse()
}

function getMoviesByRating(sessions: DiaryEntry[]): WatchedMovie[] {
  const bestFirst = [...sessions].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
  const movies = new Map<number, WatchedMovie>()

  for (const { movie, rating } of bestFirst) {
    if (!movies.has(movie.id)) movies.set(movie.id, { movie, rating })
  }

  return [...movies.values()]
}

export function buildYearRecap(diary: DiaryEntry[], year: string): YearRecap {
  const sessions = sortDiaryEntries(diary.filter((entry) => getYear(entry) === year))
  const ratings = sessions.flatMap((entry) => entry.rating ?? [])
  const ratingSum = ratings.reduce((sum, rating) => sum + rating, 0)

  return {
    sessions,
    movies: getMoviesByRating(sessions),
    ratings: RATING_STEPS.map((stars) => ({
      stars,
      count: ratings.filter((rating) => rating === stars).length,
    })),
    averageRating: ratings.length > 0 ? ratingSum / ratings.length : null,
  }
}
