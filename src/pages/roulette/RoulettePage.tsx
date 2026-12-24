import { Bookmark } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { SavedMoviesEmptyState } from '@/features/library/components/SavedMoviesEmptyState'
import { RouletteFiltersBar } from '@/features/roulette/components/RouletteFiltersBar'
import { RouletteGame } from '@/features/roulette/components/RouletteGame'
import { useRoulettePool } from '@/hooks/useRoulettePool'
import { useRouletteStore } from '@/stores/rouletteStore'

function Stage({ children }: { children: ReactNode }) {
  return (
    <div className="dark curtain flex-1 text-fg">
      <div className="container-page flex min-h-[22rem] flex-col items-center justify-center pb-10 text-center">
        {children}
      </div>
    </div>
  )
}

export function RoulettePage() {
  const { maxRuntime, moodId, onlyMine, clearFilters } = useRouletteStore()
  const { movies, total, pendingCount, failedCount, retryFailed } = useRoulettePool()
  const isLoading = pendingCount > 0

  return (
    <>
      <div className="dark curtain curtain-top text-fg">
        <div className="container-page pb-5 pt-8 text-center lg:pt-12">
          <h1 className="display text-5xl sm:text-6xl lg:text-7xl">O que assistir hoje?</h1>
          <p className="mt-3 text-fg/85">A roleta escolhe um filme da sua lista.</p>
          {total > 0 ? <RouletteFiltersBar /> : null}

          {!isLoading && failedCount > 0 ? (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[15px]">
              <p role="alert">
                {failedCount === 1
                  ? 'Não foi possível conferir 1 filme da sua lista, e ele ficou de fora.'
                  : `Não foi possível conferir ${failedCount} filmes da sua lista, e eles ficaram de fora.`}
              </p>
              <Button size="sm" onClick={retryFailed}>
                Tentar de novo
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      {total === 0 ? (
        <Stage>
          <SavedMoviesEmptyState
            icon={Bookmark}
            title="Sua lista está vazia"
            description="Marque alguns filmes com “Quero ver” e volte aqui para sortear."
            buttonVariant="inverted"
          />
        </Stage>
      ) : null}

      {isLoading ? (
        <Stage>
          <p role="status" className="text-lg font-medium">
            Conferindo os filmes da sua lista…
          </p>
          <p aria-hidden="true" className="mt-1 text-fg/80">
            {total - pendingCount} de {total}
          </p>
        </Stage>
      ) : null}

      {!isLoading && movies.length > 0 ? (
        <RouletteGame key={`${maxRuntime}-${moodId}-${onlyMine}`} movies={movies} />
      ) : null}

      {!isLoading && movies.length === 0 && total > 0 ? (
        <Stage>
          {total > failedCount ? (
            <>
              <h2 className="display text-4xl">Nenhum filme combina com esses filtros</h2>
              <p className="mt-3 max-w-md text-pretty text-fg/85">
                Aumente o tempo, troque o humor ou inclua filmes de outros streamings.
              </p>
              <Button size="lg" variant="inverted" className="mt-6" onClick={clearFilters}>
                Limpar filtros
              </Button>
            </>
          ) : null}
        </Stage>
      ) : null}
    </>
  )
}
