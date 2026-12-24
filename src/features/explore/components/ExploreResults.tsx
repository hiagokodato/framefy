import { MoviesInfiniteGrid } from '@/features/movies/components/MoviesInfiniteGrid'
import { SearchEmptyState } from '@/features/search/components/SearchEmptyState'
import {
  useDiscoverMoviesInfinite,
  type DiscoverFiltersBase,
} from '@/hooks/useDiscoverMoviesInfinite'

type ExploreResultsProps = {
  filters: DiscoverFiltersBase
}

export function ExploreResults({ filters }: ExploreResultsProps) {
  const query = useDiscoverMoviesInfinite(filters)

  return (
    <MoviesInfiniteGrid
      query={query}
      emptyState={
        <SearchEmptyState
          title={
            filters.upcoming
              ? 'Nenhuma estreia com esses gêneros'
              : 'Nenhum filme com esses filtros'
          }
          description="Remova algum filtro ou escolha outros gêneros para ver mais filmes."
        />
      }
    />
  )
}
