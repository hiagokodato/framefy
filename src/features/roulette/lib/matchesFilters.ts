import type { MovieSummary } from '@/types/tmdb/movie'

type SummaryFilters = {
  maxRuntime: number | null
  genreIds: number[]
  excludedGenreIds: number[]
  providerIds: number[]
}

export function matchesFilters(
  { runtime, genreIds, watchOptions }: MovieSummary,
  filters: SummaryFilters,
): boolean {
  if (filters.maxRuntime !== null && (!runtime || runtime > filters.maxRuntime)) return false

  if (filters.genreIds.length > 0 && !filters.genreIds.some((id) => genreIds.includes(id))) {
    return false
  }

  if (filters.excludedGenreIds.some((id) => genreIds.includes(id))) return false

  if (filters.providerIds.length === 0) return true

  return [watchOptions?.flatrate, watchOptions?.free, watchOptions?.ads]
    .flatMap((providers) => providers ?? [])
    .some((provider) => filters.providerIds.includes(provider.provider_id))
}
