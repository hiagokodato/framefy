import { Heart } from 'lucide-react'

import { SaveButton } from '@/features/library/components/SaveButton'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { toSavedMovie, type SaveableMovie } from '@/types/saved-movie'

type FavoriteButtonProps = {
  movie: SaveableMovie
  showLabel?: boolean
}

export function FavoriteButton({ movie, showLabel = false }: FavoriteButtonProps) {
  const active = useFavoritesStore((state) => state.has(movie.id))
  const toggle = useFavoritesStore((state) => state.toggle)

  return (
    <SaveButton
      icon={Heart}
      active={active}
      label={active ? 'Nos favoritos' : 'Favoritar'}
      actionLabel={active ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      showLabel={showLabel}
      onToggle={() => toggle(toSavedMovie(movie))}
    />
  )
}
