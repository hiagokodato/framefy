import { useInfiniteQuery } from '@tanstack/react-query'

import { fetchMoviesPage } from '@/features/movies/lib/fetchMoviesPage'
import { movieKeys } from '@/features/movies/queryKeys'
import { getNextPage } from '@/services/tmdb'
import type { DiscoverFilters } from '@/types/tmdb/discover'

export type DiscoverFiltersBase = Omit<DiscoverFilters, 'page'>

export function useDiscoverMoviesInfinite(filters: DiscoverFiltersBase) {
  return useInfiniteQuery({
    queryKey: movieKeys.discoverInfinite(filters),
    queryFn: ({ client, pageParam }) => fetchMoviesPage(client, { ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: getNextPage,
  })
}
