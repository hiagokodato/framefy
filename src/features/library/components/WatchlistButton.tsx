import { Bookmark } from 'lucide-react'

import { SaveButton } from '@/features/library/components/SaveButton'
import { useWatchlistStore } from '@/stores/watchlistStore'
import { toSavedMovie, type SaveableMovie } from '@/types/saved-movie'

type WatchlistButtonProps = {
  movie: SaveableMovie
  showLabel?: boolean
}

export function WatchlistButton({ movie, showLabel = false }: WatchlistButtonProps) {
  const active = useWatchlistStore((state) => state.has(movie.id))
  const toggle = useWatchlistStore((state) => state.toggle)

  return (
    <SaveButton
      icon={Bookmark}
      active={active}
      label={active ? 'Na minha lista' : 'Quero ver'}
      actionLabel={active ? 'Remover da lista' : 'Adicionar à lista'}
      showLabel={showLabel}
      onToggle={() => toggle(toSavedMovie(movie))}
    />
  )
}
