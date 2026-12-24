import { getMoodById } from '@/features/mood/lib/moods'
import { matchesFilters } from '@/features/roulette/lib/matchesFilters'
import { useMovieSummaries } from '@/hooks/useMovieSummaries'
import { useMyProvidersStore } from '@/stores/myProvidersStore'
import { useRouletteStore } from '@/stores/rouletteStore'
import { useWatchlistStore } from '@/stores/watchlistStore'

export function useRoulettePool() {
  const watchlist = useWatchlistStore((state) => state.items)
  const myProviderIds = useMyProvidersStore((state) => state.ids)
  const { maxRuntime, moodId, onlyMine } = useRouletteStore()

  const mood = getMoodById(moodId)
  const genreIds = mood?.filters.genreIds ?? []
  const excludedGenreIds = mood?.filters.excludedGenreIds ?? []
  const providerIds = onlyMine ? myProviderIds : []
  const hasFilters = maxRuntime !== null || genreIds.length > 0 || providerIds.length > 0

  const summaries = useMovieSummaries(
    watchlist.map((movie) => movie.id),
    hasFilters,
  )
  const total = watchlist.length

  if (!hasFilters) {
    return { movies: watchlist, total, pendingCount: 0, failedCount: 0, retryFailed: () => {} }
  }

  const failed = summaries.filter((summary) => summary.isError)

  return {
    movies: watchlist.filter((_, index) => {
      const summary = summaries[index].data
      return (
        summary && matchesFilters(summary, { maxRuntime, genreIds, excludedGenreIds, providerIds })
      )
    }),
    total,
    pendingCount: summaries.filter((summary) => summary.isPending).length,
    failedCount: failed.length,
    retryFailed: () => failed.forEach((summary) => void summary.refetch()),
  }
}
