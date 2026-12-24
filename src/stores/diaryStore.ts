import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { syncTabs } from '@/lib/syncTabs'
import type { DiaryEntry, DiaryLog } from '@/types/diary'
import type { SavedMovie } from '@/types/saved-movie'

type DiaryState = {
  entries: DiaryEntry[]
  add: (movie: SavedMovie, log: DiaryLog) => void
  update: (id: number, log: DiaryLog) => void
  remove: (id: number) => void
}

export const useDiaryStore = create<DiaryState>()(
  persist(
    (set, get) => ({
      entries: [],
      add: (movie, log) => set({ entries: [{ id: Date.now(), movie, ...log }, ...get().entries] }),
      update: (id, log) =>
        set({
          entries: get().entries.map((entry) => (entry.id === id ? { ...entry, ...log } : entry)),
        }),
      remove: (id) => set({ entries: get().entries.filter((entry) => entry.id !== id) }),
    }),
    { name: 'framefy.diary' },
  ),
)

syncTabs(useDiaryStore)
