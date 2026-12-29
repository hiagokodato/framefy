import { useQueries, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { movieKeys } from '@/features/movies/queryKeys'
import { rankRecommendations } from '@/features/recommendations/lib/rankRecommendations'
import { fetchComingToBrazilIds, fetchRecommendations, isNotFoundError } from '@/services/tmdb'
import { useDiaryStore } from '@/stores/diaryStore'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { useWatchlistStore } from '@/stores/watchlistStore'

export const MAX_FAVORITES = 30
const MAX_RECOMMENDATIONS = 40

function readLibrary() {
  const favorites = useFavoritesStore.getState().items
  const watchlist = useWatchlistStore.getState().items
  const watched = useDiaryStore.getState().entries.map((entry) => entry.movie)

  return {
    favorites: favorites.slice(0, MAX_FAVORITES),
    knownIds: [...favorites, ...watchlist, ...watched].map((movie) => movie.id),
  }
}

export function useRecommendedMovies() {
  const [{ favorites, knownIds }] = useState(readLibrary)
  const comingToBrazil = useQuery({
    queryKey: movieKeys.comingToBrazil(),
    queryFn: fetchComingToBrazilIds,
  })
  const lists = useQueries({
    queries: favorites.map((favorite) => ({
      queryKey: movieKeys.recommendations(favorite.id),
      queryFn: () => fetchRecommendations(favorite.id),
      staleTime: 1000 * 60 * 60,
    })),
  })

  const isPending = comingToBrazil.isPending || lists.some((list) => list.isPending)
  const failed = lists.filter((list) => list.isLoadingError && !isNotFoundError(list.error))
  const recommendations = rankRecommendations(
    favorites.map((favorite, index) => ({ favorite, movies: lists[index].data ?? [] })),
    [...knownIds, ...(comingToBrazil.data ?? [])],
  )

  return {
    recommendations: isPending ? [] : recommendations.slice(0, MAX_RECOMMENDATIONS),
    isPending,
    error: lists.some((list) => list.data) ? null : failed.at(0)?.error,
    failedCount: failed.length,
    retryFailed: () => failed.forEach((list) => void list.refetch()),
  }
}
