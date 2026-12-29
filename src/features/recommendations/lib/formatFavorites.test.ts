import { describe, expect, it } from 'vitest'

import { formatFavorites } from '@/features/recommendations/lib/formatFavorites'
import { savedMovie } from '@/test/fixtures'

const favorites = ['Matrix', 'Interestelar', 'Parasita', 'Shrek'].map((title, index) =>
  savedMovie(index + 1, { title }),
)

describe('formatFavorites', () => {
  it.each([
    [1, 'Matrix'],
    [2, 'Matrix e Interestelar'],
    [3, 'Matrix e mais 2'],
    [4, 'Matrix e mais 3'],
  ])('names %i favorites without listing them all', (count, text) => {
    expect(formatFavorites(favorites.slice(0, count))).toBe(text)
  })
})
