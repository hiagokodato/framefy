import { useSearchParams } from 'react-router-dom'

import { MoodBand } from '@/features/mood/components/MoodBand'
import { DEFAULT_MOOD_ID, getMoodById, isMoodId, type MoodId } from '@/features/mood/lib/moods'
import { MoviesInfiniteGrid } from '@/features/movies/components/MoviesInfiniteGrid'
import { SearchEmptyState } from '@/features/search/components/SearchEmptyState'
import { useDiscoverMoviesInfinite } from '@/hooks/useDiscoverMoviesInfinite'

export function MoodPage() {
  const [params] = useSearchParams()
  const moodParam = params.get('mood')
  const selectedId: MoodId = moodParam && isMoodId(moodParam) ? moodParam : DEFAULT_MOOD_ID
  const mood = getMoodById(selectedId) ?? getMoodById(DEFAULT_MOOD_ID)!
  const query = useDiscoverMoviesInfinite(mood.filters)

  return (
    <>
      <MoodBand heading="h1" selectedId={selectedId} />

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
