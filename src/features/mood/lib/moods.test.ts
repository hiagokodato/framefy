import { describe, expect, it } from 'vitest'

import { DEFAULT_MOOD_ID, getMoodById, isMoodId, MOODS } from '@/features/mood/lib/moods'

describe('MOODS', () => {
  it('gives every mood its own id', () => {
    const ids = MOODS.map((mood) => mood.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('starts on a mood that exists', () => {
    expect(getMoodById(DEFAULT_MOOD_ID)?.id).toBe(DEFAULT_MOOD_ID)
  })

  // A genre that is both asked for and excluded only takes movies away from the results.
  it.each(MOODS)('never asks for a genre it also excludes: $label', ({ filters }) => {
    const both = filters.genreIds.filter((id) => filters.excludedGenreIds?.includes(id))

    expect(both).toEqual([])
  })
})

describe('getMoodById', () => {
  it('finds a mood by its id', () => {
    expect(getMoodById('scary')?.label).toBe('Tensão')
  })

  it.each([null, undefined, '', 'sad'])('returns nothing for %o', (id) => {
    expect(getMoodById(id)).toBeUndefined()
  })
})

describe('isMoodId', () => {
  it('tells mood ids from other text', () => {
    expect(isMoodId('relaxed')).toBe(true)
    expect(isMoodId('RELAXED')).toBe(false)
    expect(isMoodId('toString')).toBe(false)
  })
})
