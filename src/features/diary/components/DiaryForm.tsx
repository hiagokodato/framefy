import { Trash2 } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StarRatingInput } from '@/features/diary/components/StarRatingInput'
import { MAX_NOTE_LENGTH } from '@/features/diary/lib/diaryEntries'
import { useDiaryStore } from '@/stores/diaryStore'
import { useWatchlistStore } from '@/stores/watchlistStore'
import type { DiaryEntry } from '@/types/diary'
import { toSavedMovie, type SaveableMovie } from '@/types/saved-movie'
import { getToday } from '@/utils/date'

type DiaryFormProps = {
  movie: SaveableMovie
  entry?: DiaryEntry
  onDone: () => void
}

export function DiaryForm({ movie, entry, onDone }: DiaryFormProps) {
  const { add, update, remove } = useDiaryStore()
  const isInWatchlist = useWatchlistStore((state) => state.has(movie.id))
  const removeFromWatchlist = useWatchlistStore((state) => state.remove)

  const [watchedOn, setWatchedOn] = useState(entry ? (entry.watchedOn ?? '') : getToday())
  const [rating, setRating] = useState(entry?.rating ?? null)
  const [note, setNote] = useState(entry?.note ?? '')
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const dateHintId = useId()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const log = { watchedOn: watchedOn || null, rating, note: note.trim() }

    if (entry) {
      update(entry.id, log)
    } else {
      add(toSavedMovie(movie), log)
      removeFromWatchlist(movie.id)
    }
    onDone()
  }

  const handleDelete = () => {
    if (entry) remove(entry.id)
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-muted">Quando você viu</span>
          <Input
            type="date"
            min="1900-01-01"
            max={getToday()}
            value={watchedOn}
            aria-describedby={dateHintId}
            className="h-11"
            onChange={(event) => setWatchedOn(event.target.value)}
          />
        </label>
        <p id={dateHintId} className="mt-1.5 text-sm text-muted">
          Deixe em branco se não lembrar.
        </p>
      </div>

      <StarRatingInput value={rating} onChange={setRating} />

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-muted">Comentário</span>
        <textarea
          value={note}
          rows={3}
          maxLength={MAX_NOTE_LENGTH}
          placeholder="O que você achou?"
          className="block w-full resize-y rounded-md border border-border bg-card px-3.5 py-2.5 text-base transition-colors placeholder:text-muted hover:border-muted/60"
          onChange={(event) => setNote(event.target.value)}
        />
      </label>

      {!entry && isInWatchlist ? (
        <p className="text-sm text-muted">Ao salvar, o filme sai da Minha lista.</p>
      ) : null}

      {isConfirmingDelete ? (
        <div role="alert">
          <p className="font-medium">Apagar este registro? A nota e o comentário serão perdidos.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button variant="primary" onClick={handleDelete}>
              Apagar
            </Button>
            <Button autoFocus onClick={() => setIsConfirmingDelete(false)}>
              Manter
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button type="submit" variant="primary">
            Salvar
          </Button>
          <Button onClick={onDone}>Cancelar</Button>
          {entry ? (
            <Button
              variant="ghost"
              className="ml-auto px-3"
              onClick={() => setIsConfirmingDelete(true)}
            >
              <Trash2 className="size-4" />
              Apagar
            </Button>
          ) : null}
        </div>
      )}
    </form>
  )
}
