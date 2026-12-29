import type { PaginatedResponse } from '@/types/tmdb/common'

const MAX_PAGE = 500

export function getNextPage(lastPage: PaginatedResponse<unknown>): number | undefined {
  const pageCount = Math.min(lastPage.total_pages, MAX_PAGE)
  return lastPage.page < pageCount ? lastPage.page + 1 : undefined
}
