import { PREMIERE_TYPES, WATCH_REGION } from '@/services/tmdb'
import type { MovieDetailsResponse } from '@/types/tmdb/movie'
import { isUnreleased } from '@/utils/movie'

export function getUpcomingPremiere(movie: MovieDetailsResponse): string | undefined {
  const regionalDates =
    movie.release_dates?.results.find((item) => item.iso_3166_1 === WATCH_REGION)?.release_dates ??
    []

  const [premiere = movie.release_date] = regionalDates
    .filter((item) => PREMIERE_TYPES.includes(item.type))
    .map((item) => item.release_date.slice(0, 10))
    .sort()

  return isUnreleased(premiere) ? premiere : undefined
}
