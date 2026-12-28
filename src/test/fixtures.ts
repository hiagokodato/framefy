// Sample data for tests. Each helper fills every field with valid values that the overrides can
// replace, so a test only spells out what it is about.
import type { DiaryEntry } from '@/types/diary'
import type { SavedMovie } from '@/types/saved-movie'
import type { Movie } from '@/types/tmdb/movie'

export function savedMovie(id: number, overrides: Partial<SavedMovie> = {}): SavedMovie {
  return {
    id,
    title: `Filme ${id}`,
    overview: `Sinopse do filme ${id}.`,
    poster_path: `/poster-${id}.jpg`,
    backdrop_path: `/backdrop-${id}.jpg`,
    release_date: '2024-05-01',
    vote_average: 7.5,
    ...overrides,
  }
}

export function movie(id: number, overrides: Partial<Movie> = {}): Movie {
  return {
    ...savedMovie(id),
    vote_count: 1000,
    popularity: 50,
    adult: false,
    original_language: 'en',
    original_title: `Movie ${id}`,
    genre_ids: [],
    ...overrides,
  }
}

export function diaryEntry(id: number, overrides: Partial<DiaryEntry> = {}): DiaryEntry {
  return {
    id,
    movie: savedMovie(id),
    watchedOn: '2026-12-01',
    rating: 4,
    note: '',
    ...overrides,
  }
}
