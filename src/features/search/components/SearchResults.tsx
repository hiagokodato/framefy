import { MoviesInfiniteGrid } from '@/features/movies/components/MoviesInfiniteGrid'
import { SearchEmptyState } from '@/features/search/components/SearchEmptyState'
import { useSearchMoviesInfinite } from '@/hooks/useSearchMoviesInfinite'
import { formatCount } from '@/utils/movie'

type SearchResultsProps = {
  query: string
}

export function SearchResults({ query }: SearchResultsProps) {
  const results = useSearchMoviesInfinite({ query })

  return (
    <MoviesInfiniteGrid
      query={results}
      formatTotal={(total) => `${formatCount(total, 'resultado', 'resultados')} para “${query}”`}
      emptyState={
        <SearchEmptyState
          title={`Nada encontrado para “${query}”`}
          description="Confira a grafia ou tente o título original do filme."
        />
      }
    />
  )
}
