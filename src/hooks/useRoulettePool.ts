import { getMoodById } from '@/features/mood/lib/moods'
import { matchesFilters } from '@/features/roulette/lib/matchesFilters'
import { useActiveProviderIds } from '@/hooks/useActiveProviderIds'
import { useMovieSummaries } from '@/hooks/useMovieSummaries'
import { useRouletteStore } from '@/stores/rouletteStore'
import { useWatchlistStore } from '@/stores/watchlistStore'

export function useRoulettePool() {
  const watchlist = useWatchlistStore((state) => state.items)
  const { maxRuntime, moodId, onlyMine } = useRouletteStore()
  const providerIds = useActiveProviderIds(onlyMine)

  const mood = getMoodById(moodId)
  const genreIds = mood?.filters.genreIds ?? []
  const excludedGenreIds = mood?.filters.excludedGenreIds ?? []
  const hasFilters = maxRuntime !== null || genreIds.length > 0 || providerIds.length > 0

  const summaries = useMovieSummaries(
    watchlist.map((movie) => movie.id),
    hasFilters,
  )
  const total = watchlist.length

  if (!hasFilters) {
    return { movies: watchlist, total, pendingCount: 0, failedCount: 0, retryFailed: () => {} }
  }

  const pendingCount = summaries.filter((summary) => summary.isPending).length
  const failed = summaries.filter((summary) => summary.isError)
  const matching = watchlist.filter((_, index) => {
    const summary = summaries[index].data
    return (
      summary && matchesFilters(summary, { maxRuntime, genreIds, excludedGenreIds, providerIds })
    )
  })

  return {
    movies: pendingCount > 0 ? [] : matching,
    total,
    pendingCount,
    failedCount: failed.length,
    retryFailed: () => failed.forEach((summary) => void summary.refetch()),
  }
}
