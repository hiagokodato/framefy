import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'

import { MovieSaveActions } from '@/features/library/components/MovieSaveActions'
import { Rating } from '@/features/movies/components/Rating'
import { cn } from '@/lib/utils'
import { useDiaryStore } from '@/stores/diaryStore'
import type { Movie } from '@/types/tmdb/movie'
import { formatReleaseDate, getReleaseYear, isUnreleased } from '@/utils/movie'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

type MovieCardProps = {
  movie: Movie
  className?: string
  priority?: boolean
}

export function MovieCard({ movie, className, priority = false }: MovieCardProps) {
  const poster = getTmdbImageUrl(movie.poster_path, 'w342')
  const isWatched = useDiaryStore((state) =>
    state.entries.some((entry) => entry.movie.id === movie.id),
  )

  return (
    <article className={cn('group relative', className)}>
      <Link to={`/movie/${movie.id}`} className="block outline-none">
        <div className="frame">
          <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-card after:absolute after:inset-0 after:rounded-md after:ring-1 after:ring-inset after:ring-fg/10">
            {poster ? (
              <img
                src={poster}
                alt=""
                loading={priority ? 'eager' : 'lazy'}
                className="size-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="display flex size-full items-center p-4 text-2xl text-muted"
              >
                {movie.title}
              </span>
            )}
          </div>
        </div>

        <h3 className="mt-3 line-clamp-2 text-[15px] font-semibold leading-snug">{movie.title}</h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-2.5 text-sm text-muted">
          {isUnreleased(movie.release_date) ? (
            `Estreia ${formatReleaseDate(movie.release_date, 'short')}`
          ) : (
            <>
              <Rating value={movie.vote_average} />
              {getReleaseYear(movie.release_date)}
            </>
          )}
          {isWatched ? (
            <span className="flex items-center gap-1 font-semibold text-accent">
              <Check className="size-3.5" strokeWidth={3} />
              Visto
            </span>
          ) : null}
        </p>
      </Link>

      <MovieSaveActions
        movie={movie}
        className="pointer-events-none absolute inset-x-2 top-2 z-10 justify-between [&>*]:pointer-events-auto"
      />
    </article>
  )
}
