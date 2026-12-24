import { Pencil, Ticket } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { DiaryDialog } from '@/features/diary/components/DiaryDialog'
import { Stars } from '@/features/diary/components/Stars'
import { formatStars, MAX_STARS } from '@/features/diary/lib/rating'
import { cn } from '@/lib/utils'
import type { DiaryEntry } from '@/types/diary'
import { parseLocalDate } from '@/utils/date'
import { getReleaseYear } from '@/utils/movie'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

type DiaryTicketProps = {
  entry: DiaryEntry
  showMovie?: boolean
}

function TicketDate({ watchedOn }: { watchedOn: string | null }) {
  if (!watchedOn) {
    return (
      <>
        <Ticket aria-hidden="true" className="size-8 text-muted" strokeWidth={1.75} />
        <span className="mt-2 text-xs text-muted sm:text-sm">Sem data</span>
      </>
    )
  }

  const date = parseLocalDate(watchedOn)

  return (
    <time dateTime={watchedOn}>
      <span className="display block text-4xl sm:text-5xl">{date.getDate()}</span>
      <span className="mt-1.5 block text-xs text-muted sm:text-sm">
        {date.toLocaleDateString('pt-BR', { month: 'short' })} {date.getFullYear()}
      </span>
    </time>
  )
}

function TicketPoster({ movie }: { movie: DiaryEntry['movie'] }) {
  const poster = getTmdbImageUrl(movie.poster_path, 'w185')

  return (
    <Link
      to={`/movie/${movie.id}`}
      tabIndex={-1}
      aria-hidden="true"
      className="block aspect-[2/3] w-12 self-start overflow-hidden rounded bg-fg/10 sm:row-span-2 sm:w-20 tiny:hidden"
    >
      {poster ? (
        <img src={poster} alt="" loading="lazy" className="size-full object-cover" />
      ) : null}
    </Link>
  )
}

export function DiaryTicket({ entry, showMovie = false }: DiaryTicketProps) {
  const [isEditing, setIsEditing] = useState(false)
  const { movie, watchedOn, rating, note } = entry

  return (
    <article className="ticket flex rounded-lg bg-card [--stub:4.5rem] sm:[--stub:5.5rem]">
      <div className="flex w-[--stub] shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-bg py-5 text-center">
        <TicketDate watchedOn={watchedOn} />
      </div>

      <div
        className={cn(
          'grid min-w-0 flex-1 gap-3 p-3.5 sm:gap-x-6 sm:p-5',
          showMovie
            ? 'grid-cols-[auto_minmax(0,1fr)_auto] sm:grid-rows-[auto_1fr]'
            : 'grid-cols-[minmax(0,1fr)_auto]',
        )}
      >
        {showMovie ? <TicketPoster movie={movie} /> : null}

        <div className={cn('min-w-0', showMovie && 'col-start-2 tiny:col-span-2 tiny:col-start-1')}>
          {showMovie ? (
            <h3 className="display mb-2 text-2xl [overflow-wrap:anywhere] sm:text-3xl">
              <Link to={`/movie/${movie.id}`} className="rounded hover:text-accent">
                {movie.title}
              </Link>
            </h3>
          ) : null}
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
            {rating === null ? null : (
              <>
                <Stars value={rating} className="text-xl" />
                <span className="sr-only">{`Sua nota: ${formatStars(rating)} de ${MAX_STARS}`}</span>
              </>
            )}
            {showMovie ? getReleaseYear(movie.release_date) : null}
            {!showMovie && rating === null ? 'Sem nota' : null}
          </p>
        </div>

        <Button
          size="icon"
          variant="ghost"
          aria-haspopup="dialog"
          aria-label={`Editar registro de ${movie.title}`}
          className="-mr-1.5 -mt-1.5"
          onClick={() => setIsEditing(true)}
        >
          <Pencil className="size-4" />
        </Button>

        {note ? (
          <p
            className={cn(
              'col-span-full max-w-prose whitespace-pre-line leading-relaxed text-fg/90 [overflow-wrap:anywhere]',
              showMovie && 'sm:col-span-1 sm:col-start-2',
            )}
          >
            {note}
          </p>
        ) : null}
      </div>

      {isEditing ? (
        <DiaryDialog movie={movie} entry={entry} onClose={() => setIsEditing(false)} />
      ) : null}
    </article>
  )
}
