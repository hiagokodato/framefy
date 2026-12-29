import type { Movie } from '@/types/tmdb/movie'

export type SaveableMovie = Pick<
  Movie,
  'id' | 'title' | 'overview' | 'poster_path' | 'backdrop_path' | 'release_date' | 'vote_average'
>

export type SavedMovie = SaveableMovie

export function toSavedMovie(movie: SaveableMovie): SavedMovie {
  return {
    id: movie.id,
    title: movie.title,
    overview: movie.overview,
    poster_path: movie.poster_path,
    backdrop_path: movie.backdrop_path,
    release_date: movie.release_date,
    vote_average: movie.vote_average,
  }
}
