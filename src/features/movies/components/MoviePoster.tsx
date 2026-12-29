import type { SaveableMovie } from '@/types/saved-movie'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

type MoviePosterProps = {
  movie: SaveableMovie
  priority?: boolean
}

export function MoviePoster({ movie, priority = false }: MoviePosterProps) {
  const poster = getTmdbImageUrl(movie.poster_path, 'w342')

  return (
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
  )
}
