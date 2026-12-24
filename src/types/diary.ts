import type { SavedMovie } from '@/types/saved-movie'

export type DiaryLog = {
  watchedOn: string | null
  rating: number | null
  note: string
}

export type DiaryEntry = DiaryLog & {
  id: number
  movie: SavedMovie
}
