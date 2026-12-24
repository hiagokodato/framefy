import { getTmdbClient } from '@/services/tmdb/client'
import { filterPage } from '@/services/tmdb/filterPage'
import { WATCH_REGION } from '@/services/tmdb/providers.service'
import type { PaginatedResponse } from '@/types/tmdb/common'
import type { DiscoverFilters } from '@/types/tmdb/discover'
import type { Genre, GenreListResponse } from '@/types/tmdb/genre'
import type { Movie } from '@/types/tmdb/movie'
import { getToday, getTomorrow } from '@/utils/date'
import { isUnreleased } from '@/utils/movie'

type DiscoverParams = Record<string, string | number | boolean>

const client = () => getTmdbClient()

export const PREMIERE_TYPES = [2, 3, 4]

export async function fetchMovieGenres(): Promise<Genre[]> {
  const { data } = await client().get<GenreListResponse>('/genre/movie/list')
  return data.genres
}

async function fetchDiscoverPage(params: DiscoverParams): Promise<PaginatedResponse<Movie>> {
  const { data } = await client().get<PaginatedResponse<Movie>>('/discover/movie', { params })
  return data
}

async function fetchUpcomingPage(params: DiscoverParams): Promise<PaginatedResponse<Movie>> {
  const page = await fetchDiscoverPage({
    ...params,
    region: WATCH_REGION,
    'release_date.gte': getTomorrow(),
    with_release_type: PREMIERE_TYPES.join('|'),
  })

  return filterPage(page, (movie) => isUnreleased(movie.release_date))
}

export async function fetchComingToBrazilIds(): Promise<number[]> {
  const fetchPage = (page: number) =>
    fetchUpcomingPage({
      page,
      sort_by: 'popularity.desc',
      include_adult: false,
      'primary_release_date.lte': getToday(),
    })

  const firstPage = await fetchPage(1)
  const otherPages = await Promise.all(
    Array.from({ length: firstPage.total_pages - 1 }, (_, index) => fetchPage(index + 2)),
  )

  return [firstPage, ...otherPages].flatMap((page) => page.results.map((movie) => movie.id))
}

function getMinVotes(filters: DiscoverFilters): number {
  if (filters.minVotes) return filters.minVotes

  if (filters.sortBy.startsWith('vote_average')) {
    const isNarrowed = filters.genreIds.length > 0 || filters.year || filters.providerIds?.length
    return isNarrowed ? 500 : 5000
  }

  if (filters.minRating) return 200
  return filters.sortBy.startsWith('release_date') ? 10 : 0
}

export async function discoverMovies(filters: DiscoverFilters): Promise<PaginatedResponse<Movie>> {
  const params: DiscoverParams = {
    page: filters.page ?? 1,
    sort_by: filters.sortBy,
    include_adult: false,
  }

  if (filters.genreIds.length > 0) {
    params.with_genres = filters.genreIds.join(filters.genreMatch === 'any' ? '|' : ',')
  }

  if (filters.excludedGenreIds?.length) {
    params.without_genres = filters.excludedGenreIds.join(',')
  }

  if (filters.upcoming) return fetchUpcomingPage(params)

  params.sort_by = filters.sortBy.replace('release_date', 'primary_release_date')
  params['primary_release_date.lte'] = getToday()
  params['vote_count.gte'] = getMinVotes(filters)

  if (filters.year) {
    params.primary_release_year = filters.year
  }

  if (filters.minRating && filters.minRating > 0) {
    params['vote_average.gte'] = filters.minRating
  }

  if (filters.providerIds?.length) {
    params.watch_region = WATCH_REGION
    params.with_watch_providers = filters.providerIds.join('|')
    params.with_watch_monetization_types = 'flatrate|free|ads'
  }

  return fetchDiscoverPage(params)
}
