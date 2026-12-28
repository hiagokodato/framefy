import { describe, expect, it } from 'vitest'

import { movie, savedMovie } from '@/test/fixtures'
import { savedMovieToCardMovie, toSavedMovie } from '@/types/saved-movie'

describe('toSavedMovie', () => {
  it('keeps only what the saved lists show, so localStorage stays small', () => {
    const details = { ...movie(1), genres: [{ id: 28, name: 'Ação' }], runtime: 120 }

    expect(toSavedMovie(details)).toStrictEqual(savedMovie(1))
  })
})

describe('savedMovieToCardMovie', () => {
  it('fills the fields a movie card needs that a saved movie does not have', () => {
    expect(savedMovieToCardMovie(savedMovie(1))).toEqual({
      ...savedMovie(1),
      vote_count: 0,
      popularity: 0,
      adult: false,
      original_language: '',
      original_title: 'Filme 1',
      genre_ids: [],
    })
  })
})
