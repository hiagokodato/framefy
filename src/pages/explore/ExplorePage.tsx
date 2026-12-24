import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

import { FilterSelect } from '@/components/ui/filter-select'
import { ExploreFiltersPanel } from '@/features/explore/components/ExploreFiltersPanel'
import { ExploreResults } from '@/features/explore/components/ExploreResults'
import { ExploreTabs } from '@/features/explore/components/ExploreTabs'
import {
  buildExploreSearchParams,
  getSortOptions,
  parseExploreSearchParams,
  type ExploreFilters,
} from '@/features/explore/lib/exploreParams'
import type { DiscoverFiltersBase } from '@/hooks/useDiscoverMoviesInfinite'
import { useMyProvidersStore } from '@/stores/myProvidersStore'
import type { DiscoverSortBy } from '@/types/tmdb/discover'

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseExploreSearchParams(searchParams), [searchParams])

  const myProviderIds = useMyProvidersStore((state) => state.ids)
  const providerIds = filters.onlyMine && myProviderIds.length > 0 ? myProviderIds : undefined

  const discoverFilters: DiscoverFiltersBase = {
    genreIds: filters.genreIds,
    year: filters.year,
    minRating: filters.minRating,
    sortBy: filters.sortBy,
    providerIds,
    upcoming: filters.upcoming,
  }

  const setFilters = (next: ExploreFilters) => {
    setSearchParams(buildExploreSearchParams({ ...next, page: 1 }), { preventScrollReset: true })
  }

  return (
    <div className="container-page pb-16 pt-6 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-x-12 lg:pt-10">
      <div className="lg:col-start-2">
        <div className="flex items-end justify-between gap-4">
          <h1 className="display text-5xl lg:text-6xl">Explorar</h1>
          <FilterSelect
            label="Ordenar por"
            value={filters.sortBy}
            onChange={(value) => setFilters({ ...filters, sortBy: value as DiscoverSortBy })}
            className="w-44 shrink-0"
          >
            {getSortOptions(filters.upcoming).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </FilterSelect>
        </div>
        <ExploreTabs filters={filters} />
      </div>

      <aside
        aria-label="Filtros"
        className="no-scrollbar mt-6 lg:sticky lg:top-20 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:max-h-[calc(100dvh-5rem)] lg:self-start lg:overflow-y-auto lg:pb-6"
      >
        <ExploreFiltersPanel
          filters={filters}
          onChange={(patch) => setFilters({ ...filters, ...patch })}
          onClear={() =>
            setFilters({ genreIds: [], sortBy: filters.sortBy, upcoming: filters.upcoming })
          }
        />
      </aside>

      <section aria-label="Resultados" className="mt-6 lg:col-start-2">
        <ExploreResults filters={discoverFilters} />
      </section>
    </div>
  )
}
