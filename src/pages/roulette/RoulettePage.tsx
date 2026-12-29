import { Bookmark } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { InlineError } from '@/components/ui/inline-error'
import { SavedMoviesEmptyState } from '@/features/library/components/SavedMoviesEmptyState'
import { RouletteFiltersBar } from '@/features/roulette/components/RouletteFiltersBar'
import { RouletteGame } from '@/features/roulette/components/RouletteGame'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRoulettePool } from '@/hooks/useRoulettePool'
import { useRouletteStore } from '@/stores/rouletteStore'

type EmptyPoolProps = {
  total: number
  pendingCount: number
  failedCount: number
}

function EmptyPool({ total, pendingCount, failedCount }: EmptyPoolProps) {
  const clearFilters = useRouletteStore((state) => state.clearFilters)

  if (total === 0) {
    return (
      <SavedMoviesEmptyState
        icon={Bookmark}
        title="Sua lista está vazia"
        description="Marque alguns filmes com “Quero ver” e volte aqui para sortear."
        buttonVariant="inverted"
      />
    )
  }

  if (pendingCount > 0) {
    return (
      <>
        <p role="status" className="text-lg font-medium">
          Conferindo os filmes da sua lista…
        </p>
        <p aria-hidden="true" className="mt-1 text-fg/80">
          {total - pendingCount} de {total}
        </p>
      </>
    )
  }

  if (failedCount === total) return null

  return (
    <>
      <h2 className="display text-4xl">Nenhum filme combina com esses filtros</h2>
      <p className="mt-3 max-w-md text-pretty text-fg/85">
        Aumente o tempo, troque o humor ou inclua filmes de outros streamings.
      </p>
      <Button size="lg" variant="inverted" className="mt-6" onClick={clearFilters}>
        Limpar filtros
      </Button>
    </>
  )
}

export function RoulettePage() {
  usePageTitle('Roleta')
  const { maxRuntime, moodId, onlyMine } = useRouletteStore()
  const { movies, total, pendingCount, failedCount, retryFailed } = useRoulettePool()

  return (
    <>
      <div className="dark curtain curtain-top text-fg">
        <div className="container-page pb-5 pt-8 text-center lg:pt-12">
          <h1 className="display text-5xl sm:text-6xl lg:text-7xl">O que assistir hoje?</h1>
          <p className="mt-3 text-fg/85">A roleta escolhe um filme da sua lista.</p>
          {total > 0 ? <RouletteFiltersBar /> : null}

          {pendingCount === 0 && failedCount > 0 ? (
            <InlineError
              message={
                failedCount === 1
                  ? 'Não foi possível conferir 1 filme da sua lista, e ele ficou de fora.'
                  : `Não foi possível conferir ${failedCount} filmes da sua lista, e eles ficaram de fora.`
              }
              onRetry={retryFailed}
              className="mt-5 justify-center text-[15px]"
            />
          ) : null}
        </div>
      </div>

      <RouletteGame
        key={`${maxRuntime}-${moodId}-${onlyMine}`}
        movies={movies}
        fallback={
          <div className="dark curtain flex-1 text-fg">
            <div className="container-page flex min-h-[22rem] flex-col items-center justify-center pb-10 text-center">
              <EmptyPool total={total} pendingCount={pendingCount} failedCount={failedCount} />
            </div>
          </div>
        }
      />
    </>
  )
}
