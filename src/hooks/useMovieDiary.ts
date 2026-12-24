import { useMemo } from 'react'

import { sortDiaryEntries } from '@/features/diary/lib/diaryEntries'
import { useDiaryStore } from '@/stores/diaryStore'
import type { DiaryEntry } from '@/types/diary'

export function useMovieDiary(movieId: number): DiaryEntry[] {
  const entries = useDiaryStore((state) => state.entries)

  return useMemo(
    () => sortDiaryEntries(entries.filter((entry) => entry.movie.id === movieId)),
    [entries, movieId],
  )
}
