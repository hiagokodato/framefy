import { Bookmark, Dices } from 'lucide-react'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button-variants'
import { PageHeader } from '@/components/ui/page-header'
import { SavedMoviesEmptyState } from '@/features/library/components/SavedMoviesEmptyState'
import { SavedMoviesGrid } from '@/features/library/components/SavedMoviesGrid'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useWatchlistStore } from '@/stores/watchlistStore'
import { formatCount } from '@/utils/movie'

export function WatchlistPage() {
  usePageTitle('Minha lista')
  const movies = useWatchlistStore((state) => state.items)
  const isEmpty = movies.length === 0

  return (
    <div className="container-page pb-16 pt-6 lg:pt-10">
      <PageHeader
        title="Minha lista"
        description={
          isEmpty
            ? 'Os filmes que você quer ver ficam aqui.'
            : `${formatCount(movies.length, 'filme salvo', 'filmes salvos')} neste aparelho.`
        }
      >
        {movies.length > 1 ? (
          <Link to="/roulette" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
            <Dices className="size-5" />
            Sortear um filme
          </Link>
        ) : null}
      </PageHeader>

      {isEmpty ? (
        <SavedMoviesEmptyState
          icon={Bookmark}
          title="Sua lista está vazia"
          description="Toque no marcador de um filme para guardar aqui."
        />
      ) : (
        <SavedMoviesGrid movies={movies} />
      )}
    </div>
  )
}
