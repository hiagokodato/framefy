export type WatchProvider = {
  provider_id: number
  provider_name: string
  logo_path: string | null
  display_priority: number
  display_priorities?: Record<string, number>
}

export type WatchProviderListResponse = {
  results: WatchProvider[]
}

export type WatchOptions = {
  link?: string
  flatrate?: WatchProvider[]
  free?: WatchProvider[]
  ads?: WatchProvider[]
  rent?: WatchProvider[]
  buy?: WatchProvider[]
}

export type MovieWatchProvidersResponse = {
  results: Record<string, WatchOptions | undefined>
}
