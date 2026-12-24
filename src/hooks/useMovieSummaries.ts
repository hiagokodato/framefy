import { useQueries } from '@tanstack/react-query'

import { movieKeys } from '@/features/movies/queryKeys'
import { fetchMovieSummary } from '@/services/tmdb'

export function useMovieSummaries(movieIds: number[], enabled: boolean) {
  return useQueries({
    queries: movieIds.map((movieId) => ({
      queryKey: movieKeys.summary(movieId),
      queryFn: () => fetchMovieSummary(movieId),
      enabled,
      staleTime: 1000 * 60 * 60,
    })),
  })
}
