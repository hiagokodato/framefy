import { Button } from '@/components/ui/button'
import { CurtainMessage } from '@/components/ui/curtain-message'
import { MoodBand } from '@/features/mood/components/MoodBand'
import { HomeHero } from '@/features/movies/components/HomeHero'
import { MovieCarouselSection } from '@/features/movies/components/MovieCarouselSection'
import { useNowPlayingMovies } from '@/hooks/useNowPlayingMovies'
import { useTopRatedMovies } from '@/hooks/useTopRatedMovies'
import { useTrendingMovies } from '@/hooks/useTrendingMovies'
import { useUpcomingMovies } from '@/hooks/useUpcomingMovies'

const FEATURED_COUNT = 6
const RANKING_COUNT = 10

export function HomePage() {
  const trending = useTrendingMovies()
  const topRated = useTopRatedMovies()
  const upcoming = useUpcomingMovies()
  const nowPlaying = useNowPlayingMovies()
  const lists = [trending, topRated, upcoming, nowPlaying]

  if (lists.every((list) => list.isError)) {
    return (
      <CurtainMessage
        title="A sessão ainda não começou"
        description="Não conseguimos buscar os filmes agora. Tente de novo em alguns minutos."
      >
        <Button
          size="lg"
          variant="inverted"
          onClick={() => lists.forEach((list) => void list.refetch())}
        >
          Tentar de novo
        </Button>
      </CurtainMessage>
    )
  }

  const trendingMovies = trending.data?.results ?? []
  const featured = trendingMovies.filter((movie) => movie.backdrop_path).slice(0, FEATURED_COUNT)

  return (
    <>
      <HomeHero movies={featured} isLoading={trending.isLoading} />

      <div className="space-y-12 py-12 lg:space-y-16 lg:py-16">
        <MovieCarouselSection
          title="Em cartaz nos cinemas"
          movies={nowPlaying.data?.results}
          isLoading={nowPlaying.isLoading}
          isError={nowPlaying.isError}
          onRetry={() => void nowPlaying.refetch()}
        />

        <MovieCarouselSection
          title={`Os ${RANKING_COUNT} mais bem avaliados`}
          movies={topRated.data?.results.slice(0, RANKING_COUNT)}
          isLoading={topRated.isLoading}
          isError={topRated.isError}
          onRetry={() => void topRated.refetch()}
          ranked
        />

        <MoodBand />

        <MovieCarouselSection
          title="Em breve"
          movies={upcoming.data?.results}
          isLoading={upcoming.isLoading}
          isError={upcoming.isError}
          onRetry={() => void upcoming.refetch()}
        />

        <MovieCarouselSection
          title="Mais filmes em alta"
          movies={trendingMovies.filter((movie) => !featured.includes(movie))}
          isLoading={trending.isLoading}
          isError={trending.isError}
          onRetry={() => void trending.refetch()}
        />
      </div>
    </>
  )
}
