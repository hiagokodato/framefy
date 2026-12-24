import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button-variants'
import { CurtainMessage } from '@/components/ui/curtain-message'
import { LoadError } from '@/components/ui/load-error'
import { DiaryButton } from '@/features/diary/components/DiaryButton'
import { MovieDiary } from '@/features/diary/components/MovieDiary'
import { FavoriteButton } from '@/features/library/components/FavoriteButton'
import { WatchlistButton } from '@/features/library/components/WatchlistButton'
import { BillingBlock } from '@/features/movies/components/BillingBlock'
import { CastRow } from '@/features/movies/components/CastRow'
import { MovieBackdrop } from '@/features/movies/components/MovieBackdrop'
import { MovieCarouselSection } from '@/features/movies/components/MovieCarouselSection'
import { MovieFacts } from '@/features/movies/components/MovieFacts'
import { TrailerPlayer } from '@/features/movies/components/TrailerPlayer'
import { WhereToWatch } from '@/features/streaming/components/WhereToWatch'
import { useMovieDetails } from '@/hooks/useMovieDetails'
import { cn } from '@/lib/utils'
import { TmdbApiError, WATCH_REGION } from '@/services/tmdb'
import { formatReleaseDate, formatRuntime, getYoutubeTrailerKey } from '@/utils/movie'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

import { MovieDetailsSkeleton } from './MovieDetailsSkeleton'

const MAX_CAST = 14

const STATUS_LABELS: Record<string, string> = {
  Rumored: 'Rumor',
  Planned: 'Planejado',
  'In Production': 'Em produção',
  'Post Production': 'Em pós-produção',
  Canceled: 'Cancelado',
}

function BackButton() {
  const navigate = useNavigate()
  const { key } = useLocation()

  return (
    <button
      type="button"
      onClick={() => (key === 'default' ? navigate('/') : navigate(-1))}
      className="inline-flex h-10 items-center gap-2 self-start rounded-md bg-bg/70 px-3.5 text-[15px] font-semibold backdrop-blur-sm transition-colors hover:bg-bg"
    >
      <ArrowLeft className="size-4" />
      Voltar
    </button>
  )
}

export function MovieDetailsPage() {
  const { id } = useParams()
  const movieId = Number(id)
  const isValidId = Number.isInteger(movieId) && movieId > 0
  const { data, isLoading, error, refetch } = useMovieDetails({ movieId, enabled: isValidId })

  if (isLoading) return <MovieDetailsSkeleton />

  if (!isValidId || (error instanceof TmdbApiError && error.status === 404)) {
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

  if (!data) {
    return (
      <div className="container-page flex flex-col gap-10 pb-16 pt-6">
        <BackButton />
        <LoadError title="O filme não carregou" error={error} onRetry={() => void refetch()} />
      </div>
    )
  }

  const poster = getTmdbImageUrl(data.poster_path, 'w500')
  const trailerKey = getYoutubeTrailerKey(data.videos?.results)
  const cast = data.credits?.cast.slice(0, MAX_CAST) ?? []

  return (
    <>
      <section className="dark screen relative -mt-16 bg-bg text-fg">
        <MovieBackdrop path={data.backdrop_path} />

        <div
          className={cn(
            'container-page relative flex flex-col pt-20',
            data.backdrop_path && 'min-h-[min(88svh,46rem)]',
          )}
        >
          <BackButton />

          <div
            className={cn(
              'mt-auto flex items-end gap-10 pb-10 pt-10 lg:pb-14',
              data.backdrop_path && 'pt-[calc(var(--picture)*0.78-7.5rem)] lg:pt-10',
            )}
          >
            {poster ? (
              <img
                src={poster}
                alt={`Cartaz de ${data.title}`}
                className="hidden aspect-[2/3] w-60 shrink-0 rounded-md object-cover lg:block"
              />
            ) : null}

            <div className="min-w-0">
              <h1
                className={cn(
                  'display max-w-3xl',
                  data.title.length > 24
                    ? 'text-[clamp(2.5rem,min(6vw,10svh),4.5rem)]'
                    : 'text-[clamp(3rem,min(7vw,13svh),6rem)]',
                )}
              >
                {data.title}
              </h1>
              {data.tagline ? <p className="mt-3 text-lg text-fg/85">{data.tagline}</p> : null}
              <MovieFacts
                rating={data.vote_average}
                facts={[
                  formatReleaseDate(data.release_date),
                  formatRuntime(data.runtime),
                  data.genres.map((genre) => genre.name).join(', '),
                  STATUS_LABELS[data.status],
                ]}
                className="mt-4"
              />
              <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-fg/85">
                {data.overview || 'Este filme ainda não tem sinopse em português.'}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <FavoriteButton movie={data} showLabel />
                <WatchlistButton movie={data} showLabel />
                <DiaryButton movie={data} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-14 py-12 lg:space-y-20 lg:py-16">
        <MovieDiary movieId={data.id} className="container-page" />

        <div
          className={cn(
            'container-page grid gap-12',
            trailerKey && 'lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-16',
          )}
        >
          <WhereToWatch options={data['watch/providers']?.results[WATCH_REGION]} />
          {trailerKey ? (
            <TrailerPlayer key={trailerKey} videoKey={trailerKey} title={data.title} />
          ) : null}
        </div>

        <div className="container-page">
          <BillingBlock credits={data.credits} />
        </div>

        {cast.length > 0 ? <CastRow cast={cast} /> : null}

        <MovieCarouselSection
          title="Recomendações"
          movies={data.recommendations?.results}
          isLoading={false}
          isError={false}
          onRetry={() => void refetch()}
        />
      </div>
    </>
  )
}
