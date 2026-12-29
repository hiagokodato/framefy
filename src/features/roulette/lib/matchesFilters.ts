import type { MovieSummary } from '@/types/tmdb/movie'

type SummaryFilters = {
  maxRuntime: number | null
  genreIds: number[]
  excludedGenreIds: number[]
  providerIds: number[]
}

export function matchesFilters(
  { runtime, genres, watchOptions }: MovieSummary,
  filters: SummaryFilters,
): boolean {
  const hasGenreOf = (genreIds: number[]) => genres.some((genre) => genreIds.includes(genre.id))

  if (filters.maxRuntime !== null && (!runtime || runtime > filters.maxRuntime)) return false
  if (filters.genreIds.length > 0 && !hasGenreOf(filters.genreIds)) return false
  if (hasGenreOf(filters.excludedGenreIds)) return false
  if (filters.providerIds.length === 0) return true

  return [watchOptions?.flatrate, watchOptions?.free, watchOptions?.ads]
    .flatMap((providers) => providers ?? [])
    .some((provider) => filters.providerIds.includes(provider.provider_id))
}
