import { DiaryButton } from '@/features/diary/components/DiaryButton'
import { FavoriteButton } from '@/features/library/components/FavoriteButton'
import { WatchlistButton } from '@/features/library/components/WatchlistButton'
import { MovieBackdrop } from '@/features/movies/components/MovieBackdrop'
import { MovieFacts } from '@/features/movies/components/MovieFacts'
import { getUpcomingPremiere } from '@/features/movies/lib/getUpcomingPremiere'
import { TrailerButton } from '@/features/trailer/components/TrailerButton'
import { cn } from '@/lib/utils'
import type { MovieDetailsResponse } from '@/types/tmdb/movie'
import { formatReleaseDate, formatRuntime, isLongTitle } from '@/utils/movie'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

import { BackButton } from './BackButton'

const STATUS_LABELS: Record<string, string> = {
  Rumored: 'Rumor',
  Planned: 'Planejado',
  'In Production': 'Em produção',
  'Post Production': 'Em pós-produção',
  Canceled: 'Cancelado',
}

export function MovieHero({ movie }: { movie: MovieDetailsResponse }) {
  const poster = getTmdbImageUrl(movie.poster_path, 'w500')
  const premiere = getUpcomingPremiere(movie)

  return (
    <section className="dark screen relative -mt-16 bg-bg text-fg">
      <MovieBackdrop path={movie.backdrop_path} />

      <div
        className={cn(
          'container-page relative flex flex-col pt-20',
          movie.backdrop_path && 'min-h-[min(88svh,46rem)]',
        )}
      >
        <div className="h-10">
          <BackButton />
        </div>

        <div
          className={cn(
            'mt-auto flex items-end gap-10 pb-10 pt-10 lg:pb-14',
            movie.backdrop_path && 'pt-[calc(var(--picture)*0.78-7.5rem)] lg:pt-10',
          )}
        >
          {poster ? (
            <img
              src={poster}
              alt={`Cartaz de ${movie.title}`}
              className="hidden aspect-[2/3] w-60 shrink-0 rounded-md object-cover lg:block"
            />
          ) : null}

          <div className="flex min-w-0 flex-col">
            <h1
              className={cn(
                'display max-w-3xl',
                isLongTitle(movie.title)
                  ? 'text-[clamp(2.5rem,min(6vw,10svh),4.5rem)]'
                  : 'text-[clamp(3rem,min(7vw,13svh),6rem)]',
              )}
            >
              {movie.title}
            </h1>
            {movie.tagline ? <p className="mt-3 text-lg text-fg/85">{movie.tagline}</p> : null}
            <MovieFacts
              rating={movie.vote_average}
              facts={[
                premiere
                  ? `Estreia em ${formatReleaseDate(premiere)}`
                  : formatReleaseDate(movie.release_date),
                formatRuntime(movie.runtime),
                movie.genres.map((genre) => genre.name).join(', '),
                STATUS_LABELS[movie.status],
              ]}
              className="mt-4"
            />
            <p className="order-1 mt-6 max-w-2xl text-pretty leading-relaxed text-fg/85 lg:order-none lg:mt-4">
              {movie.overview || 'Este filme ainda não tem sinopse em português.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <TrailerButton movie={movie} variant="primary" />
              <FavoriteButton movie={movie} showLabel />
              <WatchlistButton movie={movie} showLabel />
              <DiaryButton movie={movie} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
