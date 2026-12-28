import { describe, expect, it } from 'vitest'

import { filterPage } from '@/services/tmdb/filterPage'
import { movie } from '@/test/fixtures'

describe('filterPage', () => {
  it('drops the movies that fail the check and lowers the total by as many', () => {
    const page = {
      page: 2,
      results: [movie(1), movie(2), movie(3)],
      total_pages: 5,
      total_results: 95,
    }

    expect(filterPage(page, ({ id }) => id !== 2)).toEqual({
      page: 2,
      results: [movie(1), movie(3)],
      total_pages: 5,
      total_results: 94,
    })
  })

  it('leaves the page it was given as it was', () => {
    const page = { page: 1, results: [movie(1)], total_pages: 1, total_results: 1 }

    filterPage(page, () => false)

    expect(page).toEqual({ page: 1, results: [movie(1)], total_pages: 1, total_results: 1 })
  })
})
