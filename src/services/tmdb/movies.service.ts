import { createLimiter } from '@/lib/limiter'
import { getTmdbClient } from '@/services/tmdb/client'
import { WATCH_REGION } from '@/services/tmdb/providers.service'
import type { PaginatedResponse, TrendingTimeWindow } from '@/types/tmdb/common'
import type { Movie, MovieDetailsResponse, MovieListParams, MovieSummary } from '@/types/tmdb/movie'

const client = () => getTmdbClient()

const limitSummaries = createLimiter(6)

export async function fetchTrendingMovies(
  timeWindow: TrendingTimeWindow = 'day',
  page = 1,
): Promise<PaginatedResponse<Movie>> {
  const { data } = await client().get<PaginatedResponse<Movie>>(`/trending/movie/${timeWindow}`, {
    params: { page },
  })
  return data
}

export async function fetchTopRatedMovies(
  params: MovieListParams = {},
): Promise<PaginatedResponse<Movie>> {
  const { data } = await client().get<PaginatedResponse<Movie>>('/movie/top_rated', {
    params,
  })
  return data
}

export async function fetchUpcomingMovies(
  params: MovieListParams = {},
): Promise<PaginatedResponse<Movie>> {
  const { data } = await client().get<PaginatedResponse<Movie>>('/movie/upcoming', {
    params,
  })
  return data
}

export async function fetchNowPlayingMovies(
  params: MovieListParams = {},
): Promise<PaginatedResponse<Movie>> {
  const { data } = await client().get<PaginatedResponse<Movie>>('/movie/now_playing', {
    params,
  })
  return data
}

export async function fetchMovieDetails(movieId: number): Promise<MovieDetailsResponse> {
  const { data } = await client().get<MovieDetailsResponse>(`/movie/${movieId}`, {
    params: {
      append_to_response: 'videos,credits,recommendations,watch/providers',
    },
  })
  return data
}

export function fetchMovieSummary(movieId: number): Promise<MovieSummary> {
  return limitSummaries(async () => {
    const { data } = await client().get<
      Pick<MovieDetailsResponse, 'runtime' | 'genres' | 'watch/providers'>
    >(`/movie/${movieId}`, {
      params: { append_to_response: 'watch/providers' },
    })
    return {
      runtime: data.runtime,
      genreIds: data.genres.map((genre) => genre.id),
      watchOptions: data['watch/providers']?.results[WATCH_REGION],
    }
  })
}

export async function searchMovies(query: string, page = 1): Promise<PaginatedResponse<Movie>> {
  const { data } = await client().get<PaginatedResponse<Movie>>('/search/movie', {
    params: { query, page, include_adult: false },
  })
  return data
}
