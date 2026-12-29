import { skipToken, useQuery } from '@tanstack/react-query'

import { movieKeys } from '@/features/movies/queryKeys'
import { pickTrailer } from '@/features/trailer/lib/pickTrailer'
import { useMovieDetails } from '@/hooks/useMovieDetails'
import { fetchOriginalVideos } from '@/services/tmdb'

const LOADED_LANGUAGES = ['pt', 'en']

export function useMovieTrailer(movieId: number) {
  const details = useMovieDetails(movieId)
  const movie = details.data
  const videos = movie?.videos?.results
  const inPortuguese = pickTrailer(videos, 'pt')

  const original = useQuery({
    queryKey: movieKeys.originalVideos(movieId),
    queryFn:
      movie && !inPortuguese && !LOADED_LANGUAGES.includes(movie.original_language)
        ? () => fetchOriginalVideos(movie)
        : skipToken,
  })

  if (details.isLoading || original.isLoading) return { trailer: undefined, isLoading: true }

  const trailer =
    inPortuguese ??
    pickTrailer(original.data, movie?.original_language) ??
    pickTrailer(videos, 'en')

  return { trailer, isLoading: false }
}
