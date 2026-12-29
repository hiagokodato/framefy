import { createLimiter } from '@/lib/limiter'
import { tmdbClient } from '@/services/tmdb/client'
import { filterPage } from '@/services/tmdb/filterPage'
import { WATCH_REGION } from '@/services/tmdb/providers.service'
import type { PaginatedResponse } from '@/types/tmdb/common'
import type { Movie, MovieDetails, MovieDetailsResponse, MovieSummary } from '@/types/tmdb/movie'
import type { MovieVideo, MovieVideosResponse } from '@/types/tmdb/video'
import { isUnreleased } from '@/utils/movie'

const limitRequests = createLimiter(6)

export async function fetchTrendingMovies(): Promise<PaginatedResponse<Movie>> {
  const { data } = await tmdbClient.get<PaginatedResponse<Movie>>('/trending/movie/day')
  return data
}

export async function fetchNowPlayingMovies(): Promise<PaginatedResponse<Movie>> {
  const { data } = await tmdbClient.get<PaginatedResponse<Movie>>('/movie/now_playing', {
    params: { region: WATCH_REGION },
  })
  return filterPage(data, (movie) => !isUnreleased(movie.release_date))
}

export async function fetchMovieDetails(movieId: number): Promise<MovieDetailsResponse> {
  const { data } = await tmdbClient.get<MovieDetailsResponse>(`/movie/${movieId}`, {
    params: {
      append_to_response: 'videos,credits,recommendations,release_dates,watch/providers',
      include_video_language: 'pt-BR,pt,en',
    },
  })
  return data
}

export async function fetchOriginalVideos(movie: MovieDetails): Promise<MovieVideo[]> {
  const { id, original_language: language, origin_country: countries = [] } = movie
  const { data } = await tmdbClient.get<MovieVideosResponse>(`/movie/${id}/videos`, {
    params: {
      include_video_language: [
        language,
        ...countries.map((country) => `${language}-${country}`),
      ].join(','),
    },
  })
  return data.results
}

export function fetchMovieSummary(movieId: number): Promise<MovieSummary> {
  return limitRequests(async () => {
    const { data } = await tmdbClient.get<
      Pick<MovieDetailsResponse, 'runtime' | 'genres' | 'watch/providers'>
    >(`/movie/${movieId}`, {
      params: { append_to_response: 'watch/providers' },
    })
    return {
      runtime: data.runtime,
      genres: data.genres,
      watchOptions: data['watch/providers']?.results[WATCH_REGION],
    }
  })
}

export function fetchRecommendations(movieId: number): Promise<Movie[]> {
  return limitRequests(async () => {
    const { data } = await tmdbClient.get<Pick<MovieDetailsResponse, 'recommendations'>>(
      `/movie/${movieId}`,
      { params: { append_to_response: 'recommendations' } },
    )
    return data.recommendations.results
  })
}

export async function searchMovies(query: string, page = 1): Promise<PaginatedResponse<Movie>> {
  const { data } = await tmdbClient.get<PaginatedResponse<Movie>>('/search/movie', {
    params: { query, page, include_adult: false },
  })
  return data
}
