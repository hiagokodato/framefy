import { useQuery } from '@tanstack/react-query'

import { movieKeys } from '@/features/movies/queryKeys'
import { fetchStreamingProviders } from '@/services/tmdb'

export function useStreamingProviders() {
  return useQuery({
    queryKey: movieKeys.providers(),
    queryFn: fetchStreamingProviders,
    staleTime: 1000 * 60 * 60 * 24,
  })
}
