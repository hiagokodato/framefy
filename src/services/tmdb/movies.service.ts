import { createLimiter } from '@/lib/limiter'
import { getTmdbClient } from '@/services/tmdb/client'
import { filterPage } from '@/services/tmdb/filterPage'
import { WATCH_REGION } from '@/services/tmdb/providers.service'
import type { PaginatedResponse, TrendingTimeWindow } from '@/types/tmdb/common'
import type {
  Movie,
  MovieDetails,
  MovieDetailsResponse,
  MovieListParams,
  MovieSummary,
} from '@/types/tmdb/movie'
import type { MovieVideo, MovieVideosResponse } from '@/types/tmdb/video'
import { isUnreleased } from '@/utils/movie'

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

export async function fetchNowPlayingMovies(
  params: MovieListParams = {},
): Promise<PaginatedResponse<Movie>> {
  const { data } = await client().get<PaginatedResponse<Movie>>('/movie/now_playing', {
    params: { region: WATCH_REGION, ...params },
  })
  return filterPage(data, (movie) => !isUnreleased(movie.release_date))
}

export async function fetchMovieDetails(movieId: number): Promise<MovieDetailsResponse> {
  const { data } = await client().get<MovieDetailsResponse>(`/movie/${movieId}`, {
    params: {
      append_to_response: 'videos,credits,recommendations,release_dates,watch/providers',
      include_video_language: 'pt-BR,pt,en',
    },
  })
  return data
}

export async function fetchOriginalVideos(movie: MovieDetails): Promise<MovieVideo[]> {
  const { id, original_language: language, origin_country: countries = [] } = movie
  const { data } = await client().get<MovieVideosResponse>(`/movie/${id}/videos`, {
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
