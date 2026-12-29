import { Sparkles } from 'lucide-react'

import { InlineError } from '@/components/ui/inline-error'
import { LoadError } from '@/components/ui/load-error'
import { SavedMoviesEmptyState } from '@/features/library/components/SavedMoviesEmptyState'
import { MovieCard } from '@/features/movies/components/MovieCard'
import { MovieCardSkeleton } from '@/features/movies/components/MovieCardSkeleton'
import { formatFavorites } from '@/features/recommendations/lib/formatFavorites'
import { useRecommendedMovies } from '@/hooks/useRecommendedMovies'

export function RecommendedMovies() {
  const { recommendations, isPending, error, failedCount, retryFailed } = useRecommendedMovies()

  if (isPending) {
    return (
      <div className="poster-grid mt-10">
        {Array.from({ length: 12 }, (_, index) => (
          <MovieCardSkeleton key={index} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <LoadError
        title="As recomendações não carregaram"
        error={error}
        onRetry={retryFailed}
        className="mt-10"
      />
    )
  }

  return (
    <>
      {failedCount > 0 ? (
        <InlineError
          message={
            failedCount === 1
              ? 'Um dos seus favoritos não carregou, e as sugestões dele ficaram de fora.'
              : `${failedCount} dos seus favoritos não carregaram, e as sugestões deles ficaram de fora.`
          }
          onRetry={retryFailed}
          className="mt-8"
        />
      ) : null}

      {recommendations.length === 0 ? (
        <SavedMoviesEmptyState
          icon={Sparkles}
          title="Nada novo por enquanto"
          description="Você já viu ou salvou tudo o que combina com seus favoritos. Favorite mais filmes para receber outras sugestões."
        />
      ) : (
        <ul className="poster-grid mt-10">
          {recommendations.map(({ movie, favorites }, index) => (
            <li key={movie.id}>
              <MovieCard movie={movie} priority={index < 6} />
              <p className="mt-1.5 line-clamp-3 text-sm text-muted">
                Por causa de{' '}
                <span className="font-medium text-fg/90">{formatFavorites(favorites)}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
