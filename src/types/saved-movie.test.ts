import { describe, expect, it } from 'vitest'

import { movie, savedMovie } from '@/test/fixtures'
import { toSavedMovie } from '@/types/saved-movie'

describe('toSavedMovie', () => {
  it('keeps only what the saved lists show, so localStorage stays small', () => {
    const details = { ...movie(1), genres: [{ id: 28, name: 'Ação' }], runtime: 120 }

    expect(toSavedMovie(details)).toStrictEqual(savedMovie(1))
  })
})
