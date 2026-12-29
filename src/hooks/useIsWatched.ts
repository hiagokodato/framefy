import { useDiaryStore } from '@/stores/diaryStore'

export function useIsWatched(movieId: number): boolean {
  return useDiaryStore((state) => state.entries.some((entry) => entry.movie.id === movieId))
}
