import type { DiscoverFilters } from '@/types/tmdb/discover'
import type { TrendingTimeWindow } from '@/types/tmdb/common'

export const movieKeys = {
  all: ['movies'] as const,
  lists: () => [...movieKeys.all, 'list'] as const,
  trending: (timeWindow: TrendingTimeWindow = 'day', page = 1) =>
    [...movieKeys.lists(), 'trending', timeWindow, page] as const,
  nowPlaying: (page = 1) => [...movieKeys.lists(), 'now-playing', page] as const,
  comingToBrazil: () => [...movieKeys.lists(), 'coming-to-brazil'] as const,
  details: (id: number) => [...movieKeys.all, 'details', id] as const,
  originalVideos: (id: number) => [...movieKeys.all, 'original-videos', id] as const,
  summary: (id: number) => [...movieKeys.all, 'summary', id] as const,
  search: (query: string, page = 1) => [...movieKeys.all, 'search', query, page] as const,
  searchInfinite: (query: string) => [...movieKeys.all, 'search-infinite', query] as const,
  genres: () => [...movieKeys.all, 'genres'] as const,
  providers: () => [...movieKeys.all, 'providers'] as const,
  discover: (filters: DiscoverFilters) => [...movieKeys.all, 'discover', filters] as const,
  discoverInfinite: (filters: Omit<DiscoverFilters, 'page'>) =>
    [...movieKeys.all, 'discover-infinite', filters] as const,
}
