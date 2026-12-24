import { Play } from 'lucide-react'
import { useState } from 'react'

import { Button, type ButtonProps } from '@/components/ui/button'
import { TrailerDialog } from '@/features/trailer/components/TrailerDialog'
import { useMovieTrailer } from '@/hooks/useMovieTrailer'
import type { SaveableMovie } from '@/types/saved-movie'

type TrailerButtonProps = {
  movie: SaveableMovie
  variant?: ButtonProps['variant']
}

export function TrailerButton({ movie, variant }: TrailerButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { trailer, isLoading } = useMovieTrailer(movie.id)

  if (!trailer && !isLoading) return null

  return (
    <>
      <Button
        size="lg"
        variant={variant}
        disabled={!trailer}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
      >
        <Play className="size-5 fill-current" />
        Ver trailer
      </Button>
      {isOpen && trailer ? (
        <TrailerDialog movie={movie} video={trailer} onClose={() => setIsOpen(false)} />
      ) : null}
    </>
  )
}
