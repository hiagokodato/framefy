import { useSearchParams } from 'react-router-dom'

import { MoodBand } from '@/features/mood/components/MoodBand'
import { DEFAULT_MOOD, getMoodById } from '@/features/mood/lib/moods'
import { MoviesInfiniteGrid } from '@/features/movies/components/MoviesInfiniteGrid'
import { SearchEmptyState } from '@/features/search/components/SearchEmptyState'
import { useDiscoverMoviesInfinite } from '@/hooks/useDiscoverMoviesInfinite'
import { usePageTitle } from '@/hooks/usePageTitle'

export function MoodPage() {
  const [params] = useSearchParams()
  const mood = getMoodById(params.get('mood')) ?? DEFAULT_MOOD
  const query = useDiscoverMoviesInfinite(mood.filters)
  usePageTitle(`Humor: ${mood.label}`)

  return (
    <>
      <MoodBand heading="h1" selectedId={mood.id} />

      <section className="container-page pb-16 pt-10 lg:pt-14">
        <h2 className="display mb-2 text-3xl lg:text-4xl">Para o humor “{mood.label}”</h2>
        <MoviesInfiniteGrid
          query={query}
          emptyState={
            <SearchEmptyState
              title="Nenhum filme para este humor"
              description="Escolha outro humor ou volte mais tarde. O catálogo do TMDB muda com frequência."
            />
          }
        />
      </section>
    </>
  )
}
