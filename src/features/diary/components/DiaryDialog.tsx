import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

import { DiaryForm } from '@/features/diary/components/DiaryForm'
import type { DiaryEntry } from '@/types/diary'
import type { SaveableMovie } from '@/types/saved-movie'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

type DiaryDialogProps = {
  movie: SaveableMovie
  entry?: DiaryEntry
  onClose: () => void
}

export function DiaryDialog({ movie, entry, onClose }: DiaryDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const poster = getTmdbImageUrl(movie.poster_path, 'w185')

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="mx-auto mt-4 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-xl border border-border bg-bg p-5 text-fg duration-200 animate-in fade-in slide-in-from-bottom-4 backdrop:bg-black/75 sm:my-auto sm:p-7"
    >
      <div className="flex items-end gap-4">
        {poster ? (
          <img src={poster} alt="" className="aspect-[2/3] w-16 shrink-0 rounded object-cover" />
        ) : null}
        <div className="min-w-0">
          <h2 id={titleId} className="display text-3xl">
            {entry ? 'Editar registro' : 'Registrar no diário'}
          </h2>
          <p className="mt-1.5 text-pretty text-muted">{movie.title}</p>
        </div>
      </div>

      <DiaryForm movie={movie} entry={entry} onDone={() => dialogRef.current?.close()} />
    </dialog>,
    document.body,
  )
}
