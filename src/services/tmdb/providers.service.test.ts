import { describe, expect, it, vi } from 'vitest'

import { fetchStreamingProviders } from '@/services/tmdb/providers.service'
import type { WatchProvider } from '@/types/tmdb/provider'

const { get } = vi.hoisted(() => ({ get: vi.fn() }))

vi.mock('@/services/tmdb/client', () => ({ getTmdbClient: () => ({ get }) }))

function provider(
  id: number,
  priority: number,
  priorities?: Record<string, number>,
): WatchProvider {
  return {
    provider_id: id,
    provider_name: `Streaming ${id}`,
    logo_path: null,
    display_priority: priority,
    display_priorities: priorities,
  }
}

describe('fetchStreamingProviders', () => {
  it('asks for the services available in Brazil', async () => {
    get.mockResolvedValueOnce({ data: { results: [] } })

    await fetchStreamingProviders()

    expect(get).toHaveBeenCalledWith('/watch/providers/movie', {
      params: { watch_region: 'BR' },
    })
  })

  it('leaves out stores that only rent or sell movies', async () => {
    get.mockResolvedValueOnce({
      data: { results: [provider(8, 1), provider(2, 2), provider(3, 3)] },
    })

    const providers = await fetchStreamingProviders()

    expect(providers.map(({ provider_id }) => provider_id)).toEqual([8])
  })

  it('orders the services as TMDB ranks them in Brazil', async () => {
    get.mockResolvedValueOnce({
      data: {
        results: [provider(8, 1, { BR: 3, US: 1 }), provider(337, 2, { BR: 1 }), provider(119, 2)],
      },
    })

    const providers = await fetchStreamingProviders()

    expect(providers.map(({ provider_id }) => provider_id)).toEqual([337, 119, 8])
  })
})
