import { motion } from 'framer-motion'
import type { Ref } from 'react'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button-variants'
import { DiaryButton } from '@/features/diary/components/DiaryButton'
import { MovieDiary } from '@/features/diary/components/MovieDiary'
import { WatchlistButton } from '@/features/library/components/WatchlistButton'
import { MovieFacts } from '@/features/movies/components/MovieFacts'
import { WhereToWatch } from '@/features/streaming/components/WhereToWatch'
import { TrailerButton } from '@/features/trailer/components/TrailerButton'
import { useMovieDetails } from '@/hooks/useMovieDetails'
import { WATCH_REGION } from '@/services/tmdb'
import type { SavedMovie } from '@/types/saved-movie'
import { formatRuntime, getReleaseYear } from '@/utils/movie'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

type RouletteResultProps = {
  movie: SavedMovie
  ref: Ref<HTMLElement>
}

export function RouletteResult({ movie: savedMovie, ref }: RouletteResultProps) {
  const { data: details } = useMovieDetails(savedMovie.id)
  const movie = details ?? savedMovie
  const poster = getTmdbImageUrl(movie.poster_path, 'w500')

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="container-page grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-16 lg:py-14"
    >
      <section ref={ref} className="flex scroll-mb-6 scroll-mt-20 gap-5 sm:gap-10">
        {poster ? (
          <img
            src={poster}
            alt=""
            className="aspect-[2/3] w-28 shrink-0 self-start rounded-md object-cover sm:w-56"
          />
        ) : null}

        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">Seu filme de hoje</p>
          <h2 className="display mt-2 text-4xl lg:text-6xl">{movie.title}</h2>
          <MovieFacts
            rating={movie.vote_average}
            facts={[
              getReleaseYear(movie.release_date),
              formatRuntime(details?.runtime),
              details?.genres.map((genre) => genre.name).join(', '),
            ]}
            className="mt-4"
          />
          <p className="mt-4 hidden max-w-2xl text-pretty leading-relaxed text-fg/85 sm:line-clamp-4">
            {movie.overview}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to={`/movie/${movie.id}`}
              className={buttonVariants({ variant: 'primary', size: 'lg' })}
            >
              Ver detalhes
            </Link>
            <TrailerButton movie={movie} />
            <WatchlistButton movie={movie} showLabel />
            <DiaryButton movie={movie} />
          </div>
        </div>
      </section>

      <MovieDiary movieId={movie.id} className="lg:col-start-1 lg:row-start-2" />

      {details ? (
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <WhereToWatch options={details['watch/providers']?.results[WATCH_REGION]} />
        </div>
      ) : null}
    </motion.div>
  )
}
