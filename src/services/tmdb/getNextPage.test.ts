import { describe, expect, it } from 'vitest'

import { getNextPage } from '@/services/tmdb/getNextPage'

const pageOf = (page: number, totalPages: number) => ({
  page,
  results: [],
  total_pages: totalPages,
  total_results: 0,
})

describe('getNextPage', () => {
  it('goes on until the last page', () => {
    expect(getNextPage(pageOf(1, 3))).toBe(2)
    expect(getNextPage(pageOf(3, 3))).toBeUndefined()
    expect(getNextPage(pageOf(1, 0))).toBeUndefined()
  })

  it('stops at page 500, the last one TMDB answers', () => {
    expect(getNextPage(pageOf(499, 40_000))).toBe(500)
    expect(getNextPage(pageOf(500, 40_000))).toBeUndefined()
  })
})
