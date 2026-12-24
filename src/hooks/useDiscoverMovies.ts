import { useQuery } from '@tanstack/react-query'

import { fetchMoviesPage } from '@/features/movies/lib/fetchMoviesPage'
import { movieKeys } from '@/features/movies/queryKeys'
import type { DiscoverFilters } from '@/types/tmdb/discover'

export function useDiscoverMovies(filters: DiscoverFilters) {
  return useQuery({
    queryKey: movieKeys.discover(filters),
    queryFn: ({ client }) => fetchMoviesPage(client, filters),
  })
}
