import { motion } from 'framer-motion'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button-variants'
import { WatchlistButton } from '@/features/library/components/WatchlistButton'
import { HomeHeroSkeleton } from '@/features/movies/components/HomeHeroSkeleton'
import { MovieBackdrop } from '@/features/movies/components/MovieBackdrop'
import { MovieFacts } from '@/features/movies/components/MovieFacts'
import { TrailerButton } from '@/features/trailer/components/TrailerButton'
import { useMovieGenres } from '@/hooks/useMovieGenres'
import { cn } from '@/lib/utils'
import type { Movie } from '@/types/tmdb/movie'
import { getReleaseYear, isLongTitle } from '@/utils/movie'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

const MAX_GENRES = 3

type HomeHeroProps = {
  movies: Movie[]
  isLoading: boolean
}

export function HomeHero({ movies, isLoading }: HomeHeroProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const { data: genres = [] } = useMovieGenres()
  const movie = movies[selectedIndex]

  if (isLoading) return <HomeHeroSkeleton />
  if (!movie) return null

  const genreNames = genres
    .filter((genre) => movie.genre_ids.includes(genre.id))
    .slice(0, MAX_GENRES)
    .map((genre) => genre.name)
    .join(', ')

  return (
    <section aria-label="Filmes em alta" className="dark screen relative -mt-16 bg-bg text-fg">
      <MovieBackdrop path={movie.backdrop_path} />

      <div className="container-page relative flex min-h-[min(92svh,50rem)] flex-col justify-end pt-[calc(var(--picture)*0.78)] lg:pt-32">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <h1
            className={cn(
              'display max-w-4xl',
              isLongTitle(movie.title)
                ? 'text-[clamp(2.5rem,min(6vw,10svh),5rem)]'
                : 'text-[clamp(3.25rem,min(8vw,14svh),7rem)]',
            )}
          >
            {movie.title}
          </h1>
          <MovieFacts
            rating={movie.vote_average}
            facts={[getReleaseYear(movie.release_date), genreNames]}
            className="mt-4"
          />
          <p className="mt-4 line-clamp-3 max-w-xl text-pretty leading-relaxed text-fg/85">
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
          </div>
        </motion.div>

        <h2 className="mt-10 text-sm font-medium text-muted">Em alta hoje</h2>
        <ul className="no-scrollbar -mx-[--gutter] flex gap-5 overflow-x-auto px-[--gutter] pb-6 pt-4">
          {movies.map((item, index) => {
            const isSelected = index === selectedIndex

            return (
              <li key={item.id} className="w-32 shrink-0 sm:w-40">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`Destacar ${item.title}`}
                  onClick={() => setSelectedIndex(index)}
                  className={cn(
                    'frame block w-full rounded-md outline-none transition-opacity',
                    isSelected ? 'frame-on' : 'opacity-60 hover:opacity-100',
                  )}
                >
                  <img
                    src={getTmdbImageUrl(item.backdrop_path, 'w300') ?? undefined}
                    alt=""
                    className="aspect-video w-full rounded-md object-cover"
                  />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
