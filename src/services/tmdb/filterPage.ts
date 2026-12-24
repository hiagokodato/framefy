import type { PaginatedResponse } from '@/types/tmdb/common'
import type { Movie } from '@/types/tmdb/movie'

export function filterPage(
  page: PaginatedResponse<Movie>,
  shouldKeep: (movie: Movie) => boolean,
): PaginatedResponse<Movie> {
  const results = page.results.filter(shouldKeep)
  const removedCount = page.results.length - results.length
  return { ...page, results, total_results: page.total_results - removedCount }
}
