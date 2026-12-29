import { useQuery } from '@tanstack/react-query'

import { movieKeys } from '@/features/movies/queryKeys'
import { fetchMovieDetails } from '@/services/tmdb'

export function useMovieDetails(movieId: number, enabled = true) {
  return useQuery({
    queryKey: movieKeys.details(movieId),
    queryFn: () => fetchMovieDetails(movieId),
    enabled,
  })
}
