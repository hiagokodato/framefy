import type { DiscoverFilters, DiscoverSortBy } from '@/types/tmdb/discover'

export type ExploreFilters = Omit<DiscoverFilters, 'providerIds' | 'page'> & {
  onlyMine?: boolean
}

type SortOption = { value: DiscoverSortBy; label: string }

export const DEFAULT_SORT: DiscoverSortBy = 'popularity.desc'

const RELEASED_SORT_OPTIONS: SortOption[] = [
  { value: 'popularity.desc', label: 'Mais populares' },
  { value: 'vote_average.desc', label: 'Melhor avaliados' },
  { value: 'release_date.desc', label: 'Mais recentes' },
  { value: 'release_date.asc', label: 'Mais antigos' },
]

const UPCOMING_SORT_OPTIONS: SortOption[] = [
  { value: 'popularity.desc', label: 'Mais esperados' },
  { value: 'release_date.asc', label: 'Data de estreia' },
]

export function getSortOptions(upcoming = false): SortOption[] {
  return upcoming ? UPCOMING_SORT_OPTIONS : RELEASED_SORT_OPTIONS
}

const isPositive = (value: number) => Number.isFinite(value) && value > 0

function parsePositive(text: string | null): number | undefined {
  const value = Number(text)
  return isPositive(value) ? value : undefined
}

export function parseExploreSearchParams(params: URLSearchParams): ExploreFilters {
  const genreIds = params.get('genres')?.split(',').map(Number).filter(isPositive) ?? []
  const upcoming = params.get('tab') === 'upcoming'
  const sortBy =
    getSortOptions(upcoming).find((option) => option.value === params.get('sort'))?.value ??
    DEFAULT_SORT

  if (upcoming) return { genreIds, sortBy, upcoming }

  return {
    genreIds,
    year: parsePositive(params.get('year')),
    minRating: parsePositive(params.get('minRating')),
    sortBy,
    onlyMine: params.get('mine') === '1',
  }
}

export function buildExploreSearchParams(filters: ExploreFilters): URLSearchParams {
  const params = new URLSearchParams()

  if (filters.upcoming) params.set('tab', 'upcoming')
  if (filters.genreIds.length > 0) params.set('genres', filters.genreIds.join(','))
  if (filters.year) params.set('year', String(filters.year))
  if (filters.minRating) params.set('minRating', String(filters.minRating))
  if (filters.sortBy !== DEFAULT_SORT) params.set('sort', filters.sortBy)
  if (filters.onlyMine) params.set('mine', '1')

  return params
}
