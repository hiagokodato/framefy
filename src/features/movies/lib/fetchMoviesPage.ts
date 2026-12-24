import type { QueryClient } from '@tanstack/react-query'

import { movieKeys } from '@/features/movies/queryKeys'
import { discoverMovies, fetchComingToBrazilIds, filterPage } from '@/services/tmdb'
import type { PaginatedResponse } from '@/types/tmdb/common'
import type { DiscoverFilters } from '@/types/tmdb/discover'
import type { Movie } from '@/types/tmdb/movie'

export async function fetchMoviesPage(
  client: QueryClient,
  filters: DiscoverFilters,
): Promise<PaginatedResponse<Movie>> {
  if (filters.upcoming) return discoverMovies(filters)

  const [page, comingToBrazilIds] = await Promise.all([
    discoverMovies(filters),
    client
      .fetchQuery({ queryKey: movieKeys.comingToBrazil(), queryFn: fetchComingToBrazilIds })
      .catch((): number[] => []),
  ])

  return filterPage(page, (movie) => !comingToBrazilIds.includes(movie.id))
}
