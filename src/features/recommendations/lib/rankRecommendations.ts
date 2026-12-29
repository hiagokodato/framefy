import type { SavedMovie } from '@/types/saved-movie'
import type { Movie } from '@/types/tmdb/movie'
import { isUnreleased } from '@/utils/movie'

const TYPICAL_RATING = 6.5
const TYPICAL_RATING_VOTES = 500
const BONUS_PER_EXTRA_FAVORITE = 0.5

export type FavoriteRecommendations = {
  favorite: SavedMovie
  movies: Movie[]
}

export type Recommendation = {
  movie: Movie
  favorites: SavedMovie[]
}

function getTrustedRating({ vote_average: rating, vote_count: votes }: Movie): number {
  return (rating * votes + TYPICAL_RATING * TYPICAL_RATING_VOTES) / (votes + TYPICAL_RATING_VOTES)
}

function getScore({ movie, favorites }: Recommendation): number {
  return getTrustedRating(movie) + BONUS_PER_EXTRA_FAVORITE * (favorites.length - 1)
}

export function rankRecommendations(
  lists: FavoriteRecommendations[],
  excludedIds: number[],
): Recommendation[] {
  const excluded = new Set(excludedIds)
  const byMovieId = new Map<number, Recommendation>()

  for (const { favorite, movies } of lists) {
    for (const movie of movies) {
      if (excluded.has(movie.id) || isUnreleased(movie.release_date)) continue

      const favorites = byMovieId.get(movie.id)?.favorites ?? []
      byMovieId.set(movie.id, { movie, favorites: [...favorites, favorite] })
    }
  }

  return [...byMovieId.values()].sort((a, b) => getScore(b) - getScore(a))
}
