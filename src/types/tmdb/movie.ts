import type { MovieCredits } from '@/types/tmdb/credits'
import type { PaginatedResponse } from '@/types/tmdb/common'
import type { MovieWatchProvidersResponse, WatchOptions } from '@/types/tmdb/provider'
import type { MovieVideosResponse } from '@/types/tmdb/video'

export type Movie = {
  id: number
  title: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  vote_average: number
  vote_count: number
  popularity: number
  adult: boolean
  original_language: string
  original_title: string
  genre_ids: number[]
}

export type Genre = {
  id: number
  name: string
}

export type MovieDetails = Movie & {
  genres: Genre[]
  runtime: number | null
  status: string
  tagline: string | null
  budget: number
  revenue: number
  homepage: string | null
  imdb_id: string | null
}

export type MovieSummary = {
  runtime: number | null
  genreIds: number[]
  watchOptions?: WatchOptions
}

export type MovieListParams = {
  page?: number
  region?: string
}

export type MovieDetailsResponse = MovieDetails & {
  videos: MovieVideosResponse
  credits: MovieCredits
  recommendations: PaginatedResponse<Movie>
  'watch/providers'?: MovieWatchProvidersResponse
}
