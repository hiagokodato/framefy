import { describe, expect, it } from 'vitest'

import { formatStars, MAX_STARS, RATING_STEPS } from '@/features/diary/lib/rating'

describe('RATING_STEPS', () => {
  it('goes from half a star to the most stars in halves', () => {
    expect(RATING_STEPS).toEqual([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5])
    expect(RATING_STEPS.at(-1)).toBe(MAX_STARS)
  })
})

describe('formatStars', () => {
  it('writes halves with a comma, as in Portuguese', () => {
    expect(formatStars(3.5)).toBe('3,5')
    expect(formatStars(4)).toBe('4')
  })
})
