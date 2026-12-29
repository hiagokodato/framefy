export type DiscoverSortBy =
  | 'popularity.desc'
  | 'release_date.desc'
  | 'release_date.asc'
  | 'vote_average.desc'

export type DiscoverFilters = {
  genreIds: number[]
  genreMatch?: 'all' | 'any'
  excludedGenreIds?: number[]
  year?: number
  minRating?: number
  minVotes?: number
  sortBy: DiscoverSortBy
  providerIds?: number[]
  upcoming?: boolean
  page?: number
}
