import { useInfiniteQuery } from '@tanstack/react-query'

import { movieKeys } from '@/features/movies/queryKeys'
import { getNextPage, searchMovies } from '@/services/tmdb'

export function useSearchMoviesInfinite(query: string) {
  return useInfiniteQuery({
    queryKey: movieKeys.searchInfinite(query),
    queryFn: ({ pageParam }) => searchMovies(query, pageParam),
    initialPageParam: 1,
    getNextPageParam: getNextPage,
  })
}
