// @vitest-environment jsdom
import { onlineManager, useInfiniteQuery } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MoviesInfiniteGrid } from '@/features/movies/components/MoviesInfiniteGrid'
import { getNextPage } from '@/services/tmdb'
import { movie } from '@/test/fixtures'
import { advanceTime, click, render } from '@/test/render'
import type { PaginatedResponse } from '@/types/tmdb/common'
import type { Movie } from '@/types/tmdb/movie'

const fetchPage = vi.fn<(page: number) => Promise<PaginatedResponse<Movie>>>()

const pageOf = (page: number) => ({
  page,
  results: [movie(page)],
  total_pages: 3,
  total_results: 3,
})

function Grid() {
  const query = useInfiniteQuery({
    queryKey: ['movies'],
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: getNextPage,
  })
  return <MoviesInfiniteGrid query={query} emptyState="Nada encontrado" />
}

class AlwaysVisibleObserver {
  private readonly onChange: (entries: { isIntersecting: boolean }[]) => void

  constructor(onChange: (entries: { isIntersecting: boolean }[]) => void) {
    this.onChange = onChange
  }

  observe() {
    this.onChange([{ isIntersecting: true }])
  }

  disconnect() {}
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('IntersectionObserver', AlwaysVisibleObserver)
  fetchPage.mockReset()
})

afterEach(() => {
  vi.useRealTimers()
  onlineManager.setOnline(true)
})

describe('MoviesInfiniteGrid', () => {
  it('stops at a page that fails, until the visitor asks for it again', async () => {
    fetchPage.mockImplementation(async (page) => {
      if (page === 2) throw new Error('TMDB fora do ar')
      return pageOf(page)
    })

    const { container } = await render(<Grid />)
    await advanceTime(60_000)

    expect(fetchPage.mock.calls).toEqual([[1], [2], [2]])
    expect(container.textContent).toContain('Os próximos filmes não carregaram.')

    fetchPage.mockReset().mockImplementation(async (page) => pageOf(page))
    await click(container, 'Tentar de novo')
    await advanceTime(1000)

    expect(fetchPage.mock.calls).toEqual([[2], [3]])
    expect(container.querySelectorAll('img')).toHaveLength(3)
  })

  it('says that the movies did not load when the connection is down', async () => {
    onlineManager.setOnline(false)
    fetchPage.mockRejectedValue(new Error('Sem conexão'))

    const { container } = await render(<Grid />)
    await advanceTime(5000)

    expect(container.textContent).toContain('Os filmes não carregaram')
    expect(container.textContent).not.toContain('Nada encontrado')
  })
})
