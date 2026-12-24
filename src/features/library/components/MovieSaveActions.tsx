import { cn } from '@/lib/utils'
import type { SaveableMovie } from '@/types/saved-movie'

import { FavoriteButton } from './FavoriteButton'
import { WatchlistButton } from './WatchlistButton'

type MovieSaveActionsProps = {
  movie: SaveableMovie
  className?: string
}

export function MovieSaveActions({ movie, className }: MovieSaveActionsProps) {
  return (
    <div className={cn('flex', className)}>
      <FavoriteButton movie={movie} />
      <WatchlistButton movie={movie} />
    </div>
  )
}
