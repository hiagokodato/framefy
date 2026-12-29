import type { DiaryEntry } from '@/types/diary'
import type { MovieSummary } from '@/types/tmdb/movie'

export type GenreCount = {
  name: string
  count: number
}

export type WatchTotals = {
  minutes: number
  genres: GenreCount[]
}

export function sumWatchTotals(
  sessions: DiaryEntry[],
  summaries: Map<number, MovieSummary | undefined>,
): WatchTotals {
  const countByGenre = new Map<string, number>()
  let minutes = 0

  for (const { movie } of sessions) {
    const summary = summaries.get(movie.id)
    minutes += summary?.runtime ?? 0

    for (const { name } of summary?.genres ?? []) {
      countByGenre.set(name, (countByGenre.get(name) ?? 0) + 1)
    }
  }

  return {
    minutes,
    genres: [...countByGenre]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'pt-BR')),
  }
}
