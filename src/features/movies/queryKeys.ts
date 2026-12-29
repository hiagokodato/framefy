import type { DiscoverFilters } from '@/types/tmdb/discover'

export const movieKeys = {
  all: ['movies'] as const,
  lists: () => [...movieKeys.all, 'list'] as const,
  trending: () => [...movieKeys.lists(), 'trending'] as const,
  nowPlaying: () => [...movieKeys.lists(), 'now-playing'] as const,
  comingToBrazil: () => [...movieKeys.lists(), 'coming-to-brazil'] as const,
  details: (id: number) => [...movieKeys.all, 'details', id] as const,
  originalVideos: (id: number) => [...movieKeys.all, 'original-videos', id] as const,
  summary: (id: number) => [...movieKeys.all, 'summary', id] as const,
  recommendations: (id: number) => [...movieKeys.all, 'recommendations', id] as const,
  search: (query: string) => [...movieKeys.all, 'search', query] as const,
  searchInfinite: (query: string) => [...movieKeys.all, 'search-infinite', query] as const,
  genres: () => [...movieKeys.all, 'genres'] as const,
  providers: () => [...movieKeys.all, 'providers'] as const,
  discover: (filters: DiscoverFilters) => [...movieKeys.all, 'discover', filters] as const,
  discoverInfinite: (filters: Omit<DiscoverFilters, 'page'>) =>
    [...movieKeys.all, 'discover-infinite', filters] as const,
}
