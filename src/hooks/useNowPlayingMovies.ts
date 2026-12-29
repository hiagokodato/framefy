import { useQuery } from '@tanstack/react-query'

import { movieKeys } from '@/features/movies/queryKeys'
import { fetchNowPlayingMovies } from '@/services/tmdb'

export function useNowPlayingMovies() {
  return useQuery({
    queryKey: movieKeys.nowPlaying(),
    queryFn: fetchNowPlayingMovies,
  })
}
