import { Heart } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'

import { LinkTabs } from '@/components/ui/link-tabs'
import { PageHeader } from '@/components/ui/page-header'
import { SavedMoviesEmptyState } from '@/features/library/components/SavedMoviesEmptyState'
import { SavedMoviesGrid } from '@/features/library/components/SavedMoviesGrid'
import { RecommendedMovies } from '@/features/recommendations/components/RecommendedMovies'
import { usePageTitle } from '@/hooks/usePageTitle'
import { MAX_FAVORITES } from '@/hooks/useRecommendedMovies'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { formatCount } from '@/utils/movie'

function getDescription(count: number, isRecommended: boolean): string {
  if (isRecommended) {
    const favorites =
      count > MAX_FAVORITES ? `seus ${MAX_FAVORITES} favoritos mais recentes` : 'seus favoritos'
    return `Filmes que combinam com ${favorites}, sem os que você já viu ou salvou.`
  }

  if (count === 0) return 'Os filmes que você mais gosta ficam aqui.'
  return `${formatCount(count, 'filme salvo', 'filmes salvos')} neste aparelho.`
}

export function FavoritesPage() {
  const [searchParams] = useSearchParams()
  const isRecommended = searchParams.get('tab') === 'recommended'
  usePageTitle(isRecommended ? 'Recomendados' : 'Favoritos')
  const movies = useFavoritesStore((state) => state.items)

  return (
    <div className="container-page pb-16 pt-6 lg:pt-10">
      <PageHeader title="Favoritos" description={getDescription(movies.length, isRecommended)} />
      <LinkTabs
        label="Favoritos e recomendados"
        tabs={[
          { label: 'Salvos', search: '', isSelected: !isRecommended },
          { label: 'Recomendados', search: 'tab=recommended', isSelected: isRecommended },
        ]}
      />

      {movies.length === 0 ? (
        <SavedMoviesEmptyState
          icon={Heart}
          title="Nenhum favorito ainda"
          description={
            isRecommended
              ? 'Toque no coração dos filmes que você curte, e as recomendações aparecem aqui.'
              : 'Toque no coração de um filme para guardar aqui.'
          }
        />
      ) : isRecommended ? (
        <RecommendedMovies />
      ) : (
        <SavedMoviesGrid movies={movies} />
      )}
    </div>
  )
}
