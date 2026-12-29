import { Button } from '@/components/ui/button'
import { CurtainMessage } from '@/components/ui/curtain-message'
import { MoodBand } from '@/features/mood/components/MoodBand'
import { HomeHero } from '@/features/movies/components/HomeHero'
import { MovieCarouselSection } from '@/features/movies/components/MovieCarouselSection'
import { useDiscoverMovies } from '@/hooks/useDiscoverMovies'
import { useNowPlayingMovies } from '@/hooks/useNowPlayingMovies'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTrendingMovies } from '@/hooks/useTrendingMovies'
import type { DiscoverFilters } from '@/types/tmdb/discover'

const FEATURED_COUNT = 6
const RANKING_COUNT = 10
const TOP_RATED: DiscoverFilters = { genreIds: [], sortBy: 'vote_average.desc' }
const UPCOMING: DiscoverFilters = { genreIds: [], sortBy: 'popularity.desc', upcoming: true }

export function HomePage() {
  usePageTitle()
  const trending = useTrendingMovies()
  const topRated = useDiscoverMovies(TOP_RATED)
  const upcoming = useDiscoverMovies(UPCOMING)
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
  const shownIds = [...featured, ...(upcoming.data?.results ?? [])].map((movie) => movie.id)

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
          movies={trendingMovies.filter((movie) => !shownIds.includes(movie.id))}
          isLoading={trending.isLoading || upcoming.isLoading}
          isError={trending.isError}
          onRetry={() => void trending.refetch()}
        />
      </div>
    </>
  )
}
