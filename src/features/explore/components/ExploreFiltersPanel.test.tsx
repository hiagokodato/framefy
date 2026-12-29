// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ExploreFiltersPanel } from '@/features/explore/components/ExploreFiltersPanel'
import { DEFAULT_SORT } from '@/features/explore/lib/exploreParams'
import { fetchMovieGenres } from '@/services/tmdb'
import { useMyProvidersStore } from '@/stores/myProvidersStore'
import { advanceTime, click, render } from '@/test/render'

vi.mock('@/services/tmdb', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/tmdb')>()),
  fetchMovieGenres: vi.fn(),
  fetchStreamingProviders: async () => [],
}))

const renderPanel = () =>
  render(
    <ExploreFiltersPanel
      filters={{ genreIds: [], sortBy: DEFAULT_SORT, onlyMine: true }}
      onChange={() => {}}
      onClear={() => {}}
    />,
  )

beforeEach(() => {
  vi.useFakeTimers()
  vi.mocked(fetchMovieGenres).mockResolvedValue([{ id: 28, name: 'Ação' }])
})

afterEach(() => {
  vi.useRealTimers()
})

describe('ExploreFiltersPanel', () => {
  it('offers to load the genres again when they fail', async () => {
    vi.mocked(fetchMovieGenres).mockRejectedValue(new Error('TMDB fora do ar'))
    const { container } = await renderPanel()
    await advanceTime(5000)
    expect(container.textContent).toContain('Os gêneros não carregaram.')

    vi.mocked(fetchMovieGenres).mockResolvedValue([{ id: 28, name: 'Ação' }])
    await click(container, 'Tentar de novo')
    await advanceTime(100)

    expect(container.textContent).toContain('Ação')
    expect(container.textContent).not.toContain('Os gêneros não carregaram.')
  })

  it('only counts "my streaming services" as a filter once one is saved', async () => {
    useMyProvidersStore.setState({ ids: [] })
    const { container: without } = await renderPanel()
    expect(without.textContent).not.toContain('Limpar filtros')

    useMyProvidersStore.setState({ ids: [8] })
    const { container: withOne } = await renderPanel()
    expect(withOne.textContent).toContain('Mais filtros (1)')
    expect(withOne.textContent).toContain('Limpar filtros')
  })
})
