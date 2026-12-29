import { Link, useParams } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button-variants'
import { CurtainMessage } from '@/components/ui/curtain-message'
import { LoadError } from '@/components/ui/load-error'
import { MovieDiary } from '@/features/diary/components/MovieDiary'
import { BillingBlock } from '@/features/movies/components/BillingBlock'
import { CastRow } from '@/features/movies/components/CastRow'
import { MovieCarouselSection } from '@/features/movies/components/MovieCarouselSection'
import { WhereToWatch } from '@/features/streaming/components/WhereToWatch'
import { TrailerCover } from '@/features/trailer/components/TrailerCover'
import { useMovieDetails } from '@/hooks/useMovieDetails'
import { useMovieTrailer } from '@/hooks/useMovieTrailer'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/lib/utils'
import { isNotFoundError, WATCH_REGION } from '@/services/tmdb'
import type { MovieDetailsResponse } from '@/types/tmdb/movie'
import { formatTitleWithYear } from '@/utils/movie'

import { BackButton } from './BackButton'
import { MovieDetailsSkeleton } from './MovieDetailsSkeleton'
import { MovieHero } from './MovieHero'

const MAX_CAST = 14

function WatchSection({ movie }: { movie: MovieDetailsResponse }) {
  const { trailer } = useMovieTrailer(movie.id)

  return (
    <div
      className={cn(
        'container-page grid gap-12',
        trailer && 'lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-16',
      )}
    >
      <WhereToWatch options={movie['watch/providers']?.results[WATCH_REGION]} />
      {trailer ? <TrailerCover key={trailer.key} movie={movie} video={trailer} /> : null}
    </div>
  )
}

export function MovieDetailsPage() {
  const { id } = useParams()
  const movieId = Number(id)
  const isValidId = Number.isInteger(movieId) && movieId > 0
  const { data: movie, isLoading, error, refetch } = useMovieDetails(movieId, isValidId)
  const isNotFound = !isValidId || isNotFoundError(error)

  usePageTitle(
    isNotFound
      ? 'Filme não encontrado'
      : movie && formatTitleWithYear(movie.title, movie.release_date),
  )

  if (isLoading) return <MovieDetailsSkeleton />

  if (isNotFound) {
    return (
      <CurtainMessage
        title="Filme não encontrado"
        description="O link pode estar errado, ou o filme saiu do catálogo do TMDB."
      >
        <Link to="/explore" className={buttonVariants({ variant: 'inverted', size: 'lg' })}>
          Explorar filmes
        </Link>
      </CurtainMessage>
    )
  }

  if (!movie) {
    return (
      <div className="container-page flex flex-col gap-10 pb-16 pt-6">
        <BackButton />
        <LoadError title="O filme não carregou" error={error} onRetry={() => void refetch()} />
      </div>
    )
  }

  const cast = movie.credits?.cast.slice(0, MAX_CAST) ?? []

  return (
    <>
      <MovieHero movie={movie} />

      <div className="space-y-14 py-12 lg:space-y-20 lg:py-16">
        <MovieDiary movieId={movie.id} className="container-page" />

        <WatchSection movie={movie} />

        <div className="container-page">
          <BillingBlock credits={movie.credits} />
        </div>

        {cast.length > 0 ? <CastRow cast={cast} /> : null}

        <MovieCarouselSection
          title="Recomendações"
          movies={movie.recommendations?.results}
          isLoading={false}
          isError={false}
          onRetry={() => void refetch()}
        />
      </div>
    </>
  )
}
