import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'

import { MovieSaveActions } from '@/features/library/components/MovieSaveActions'
import { MoviePoster } from '@/features/movies/components/MoviePoster'
import { Rating } from '@/features/movies/components/Rating'
import { useIsWatched } from '@/hooks/useIsWatched'
import { cn } from '@/lib/utils'
import type { SaveableMovie } from '@/types/saved-movie'
import { formatReleaseDate, getReleaseYear, isUnreleased } from '@/utils/movie'

type MovieCardProps = {
  movie: SaveableMovie
  className?: string
  priority?: boolean
}

export function MovieCard({ movie, className, priority = false }: MovieCardProps) {
  const isWatched = useIsWatched(movie.id)

  return (
    <article className={cn('group relative', className)}>
      <Link to={`/movie/${movie.id}`} className="block outline-none">
        <MoviePoster movie={movie} priority={priority} />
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
