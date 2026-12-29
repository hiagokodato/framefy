import { Ticket } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { DiaryDialog } from '@/features/diary/components/DiaryDialog'
import { useIsWatched } from '@/hooks/useIsWatched'
import { cn } from '@/lib/utils'
import type { SaveableMovie } from '@/types/saved-movie'

export function DiaryButton({ movie }: { movie: SaveableMovie }) {
  const [isOpen, setIsOpen] = useState(false)
  const isWatched = useIsWatched(movie.id)

  return (
    <>
      <Button size="lg" aria-haspopup="dialog" onClick={() => setIsOpen(true)}>
        <Ticket className={cn('size-5', isWatched && 'fill-accent text-accent')} />
        {isWatched ? 'Vi de novo' : 'Já vi'}
      </Button>
      {isOpen ? <DiaryDialog movie={movie} onClose={() => setIsOpen(false)} /> : null}
    </>
  )
}
