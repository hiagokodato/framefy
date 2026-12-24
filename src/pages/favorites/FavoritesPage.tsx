import { Heart } from 'lucide-react'

import { PageHeader } from '@/components/ui/page-header'
import { SavedMoviesEmptyState } from '@/features/library/components/SavedMoviesEmptyState'
import { SavedMoviesGrid } from '@/features/library/components/SavedMoviesGrid'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { formatCount } from '@/utils/movie'

export function FavoritesPage() {
  const movies = useFavoritesStore((state) => state.items)
  const isEmpty = movies.length === 0

  return (
    <div className="container-page pb-16 pt-6 lg:pt-10">
      <PageHeader
        title="Favoritos"
        description={
          isEmpty
            ? 'Os filmes que você mais gosta ficam aqui.'
            : `${formatCount(movies.length, 'filme salvo', 'filmes salvos')} neste aparelho.`
        }
      />

      {isEmpty ? (
        <SavedMoviesEmptyState
          icon={Heart}
          title="Nenhum favorito ainda"
          description="Toque no coração de um filme para guardar aqui."
        />
      ) : (
        <SavedMoviesGrid movies={movies} />
      )}
    </div>
  )
}
