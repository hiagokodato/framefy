import { Rating } from '@/features/movies/components/Rating'
import { cn } from '@/lib/utils'
import type { Movie } from '@/types/tmdb/movie'
import { getReleaseYear } from '@/utils/movie'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

type SuggestionListProps = {
  id: string
  movies: Movie[]
  activeIndex: number
  onHighlight: (index: number) => void
  onSelect: (movie: Movie) => void
  onSeeAll: () => void
}

function Suggestion({ movie }: { movie: Movie }) {
  const poster = getTmdbImageUrl(movie.poster_path, 'w92')

  return (
    <>
      <div className="h-16 w-11 shrink-0 overflow-hidden rounded bg-card">
        {poster ? (
          <img src={poster} alt="" className="size-full object-cover" loading="lazy" />
        ) : null}
      </div>
      <div className="min-w-0">
        <div className="line-clamp-2 text-[15px] font-semibold leading-snug">{movie.title}</div>
        <div className="mt-0.5 flex items-center gap-2.5 text-sm text-muted">
          <Rating value={movie.vote_average} />
          {getReleaseYear(movie.release_date)}
        </div>
      </div>
    </>
  )
}

export function SuggestionList({
  id,
  movies,
  activeIndex,
  onHighlight,
  onSelect,
  onSeeAll,
}: SuggestionListProps) {
  const seeAllIndex = movies.length

  return (
    <ul
      id={id}
      role="listbox"
      tabIndex={-1}
      aria-label="Sugestões"
      className="max-h-[min(34rem,75vh)] overflow-y-auto p-2"
    >
      {movies.map((movie, index) => (
        <li
          key={movie.id}
          id={`${id}-${index}`}
          role="option"
          aria-selected={index === activeIndex}
          onMouseEnter={() => onHighlight(index)}
          onClick={() => onSelect(movie)}
          className={cn(
            'flex cursor-pointer items-center gap-3 rounded-md p-2 transition-colors',
            index === activeIndex && 'bg-fg/10',
          )}
        >
          <Suggestion movie={movie} />
        </li>
      ))}
      <li
        id={`${id}-${seeAllIndex}`}
        role="option"
        aria-selected={activeIndex === seeAllIndex}
        onMouseEnter={() => onHighlight(seeAllIndex)}
        onClick={onSeeAll}
        className={cn(
          'mt-1 cursor-pointer rounded-md px-3 py-3 text-center text-[15px] font-semibold transition-colors',
          activeIndex === seeAllIndex ? 'bg-primary text-white' : 'bg-fg/10',
        )}
      >
        Ver todos os resultados
      </li>
    </ul>
  )
}
