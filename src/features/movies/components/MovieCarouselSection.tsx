import { Button } from '@/components/ui/button'
import { MovieCard } from '@/features/movies/components/MovieCard'
import { MovieCardSkeleton } from '@/features/movies/components/MovieCardSkeleton'
import { MovieRow } from '@/features/movies/components/MovieRow'
import type { Movie } from '@/types/tmdb/movie'

const CARD_WIDTH = 'w-36 sm:w-44'

type MovieCarouselSectionProps = {
  title: string
  movies?: Movie[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  ranked?: boolean
}

export function MovieCarouselSection({
  title,
  movies = [],
  isLoading,
  isError,
  onRetry,
  ranked = false,
}: MovieCarouselSectionProps) {
  if (isError) {
    return (
      <section className="container-page">
        <h2 className="display text-3xl lg:text-4xl">{title}</h2>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-muted">
          <p>Esta seção não carregou.</p>
          <Button size="sm" onClick={onRetry}>
            Tentar de novo
          </Button>
        </div>
      </section>
    )
  }

  if (!isLoading && movies.length === 0) return null

  return (
    <MovieRow title={title} ordered={ranked}>
      {isLoading
        ? Array.from({ length: 8 }, (_, index) => (
            <li key={index}>
              <MovieCardSkeleton className={CARD_WIDTH} />
            </li>
          ))
        : movies.map((movie, index) => (
            <li key={movie.id} className="flex">
              {ranked ? (
                <span
                  aria-hidden="true"
                  className="display flex h-[13.5rem] shrink-0 select-none items-end pr-2 text-[8.5rem] leading-[0.74] text-primary sm:h-[16.5rem] sm:text-[11rem]"
                >
                  {index + 1}
                </span>
              ) : null}
              <MovieCard movie={movie} priority={index < 2} className={CARD_WIDTH} />
            </li>
          ))}
    </MovieRow>
  )
}
