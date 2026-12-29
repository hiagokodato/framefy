import { useQuery } from '@tanstack/react-query'

import { movieKeys } from '@/features/movies/queryKeys'
import { MIN_QUERY_LENGTH } from '@/features/search/lib/searchSettings'
import { searchMovies } from '@/services/tmdb'

export function useSearchMovies(query: string, enabled: boolean) {
  return useQuery({
    queryKey: movieKeys.search(query),
    queryFn: () => searchMovies(query),
    enabled: enabled && query.length >= MIN_QUERY_LENGTH,
  })
}
