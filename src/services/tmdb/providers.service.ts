import { getTmdbClient } from '@/services/tmdb/client'
import type { WatchProvider, WatchProviderListResponse } from '@/types/tmdb/provider'

export const WATCH_REGION = 'BR'

const STORE_ONLY_PROVIDER_IDS = new Set([2, 3, 10, 68, 192])

export async function fetchStreamingProviders(): Promise<WatchProvider[]> {
  const { data } = await getTmdbClient().get<WatchProviderListResponse>('/watch/providers/movie', {
    params: { watch_region: WATCH_REGION },
  })

  const priority = (provider: WatchProvider) =>
    provider.display_priorities?.[WATCH_REGION] ?? provider.display_priority

  return data.results
    .filter((provider) => !STORE_ONLY_PROVIDER_IDS.has(provider.provider_id))
    .sort((a, b) => priority(a) - priority(b))
}
