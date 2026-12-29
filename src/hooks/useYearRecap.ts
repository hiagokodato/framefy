import { sumWatchTotals } from '@/features/recap/lib/watchTotals'
import { buildYearRecap } from '@/features/recap/lib/yearRecap'
import { useMovieSummaries } from '@/hooks/useMovieSummaries'
import { isNotFoundError } from '@/services/tmdb'
import { useDiaryStore } from '@/stores/diaryStore'

export function useYearRecap(year: string) {
  const diary = useDiaryStore((state) => state.entries)
  const recap = buildYearRecap(diary, year)
  const movieIds = recap.movies.map(({ movie }) => movie.id)
  const summaries = useMovieSummaries(movieIds, true)

  const pending = summaries.filter((summary) => summary.isPending)
  const failed = summaries.filter(
    (summary) => summary.isLoadingError && !isNotFoundError(summary.error),
  )
  const withoutRuntime = summaries.filter((summary) => !summary.data?.runtime)
  const summaryByMovieId = new Map(movieIds.map((id, index) => [id, summaries[index].data]))

  return {
    ...recap,
    ...sumWatchTotals(recap.sessions, summaryByMovieId),
    pendingCount: pending.length,
    failedCount: failed.length,
    withoutRuntimeCount: withoutRuntime.length - pending.length - failed.length,
    retryFailed: () => failed.forEach((summary) => void summary.refetch()),
  }
}
