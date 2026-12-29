import { useQuery } from '@tanstack/react-query'

import { movieKeys } from '@/features/movies/queryKeys'
import { fetchTrendingMovies } from '@/services/tmdb'

export function useTrendingMovies() {
  return useQuery({
    queryKey: movieKeys.trending(),
    queryFn: fetchTrendingMovies,
  })
}
