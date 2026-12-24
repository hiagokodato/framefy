import { create } from 'zustand'

import type { MoodId } from '@/features/mood/lib/moods'
import type { SavedMovie } from '@/types/saved-movie'

type RouletteFilters = {
  maxRuntime: number | null
  moodId: MoodId | null
  onlyMine: boolean
}

type RouletteState = RouletteFilters & {
  winner: SavedMovie | null
  setFilters: (filters: Partial<RouletteFilters>) => void
  clearFilters: () => void
  setWinner: (winner: SavedMovie) => void
}

const NO_FILTERS: RouletteFilters = { maxRuntime: null, moodId: null, onlyMine: false }

export const useRouletteStore = create<RouletteState>()((set) => ({
  ...NO_FILTERS,
  winner: null,
  setFilters: (filters) => set({ ...filters, winner: null }),
  clearFilters: () => set({ ...NO_FILTERS, winner: null }),
  setWinner: (winner) => set({ winner }),
}))
