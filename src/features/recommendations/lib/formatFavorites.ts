import type { SavedMovie } from '@/types/saved-movie'

export function formatFavorites(favorites: SavedMovie[]): string {
  const titles = favorites.map((favorite) => favorite.title)
  if (titles.length > 2) return `${titles[0]} e mais ${titles.length - 1}`
  return titles.join(' e ')
}
