import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { FilterSelect } from '@/components/ui/filter-select'
import { InlineError } from '@/components/ui/inline-error'
import { GenreChips } from '@/features/explore/components/GenreChips'
import type { ExploreFilters } from '@/features/explore/lib/exploreParams'
import { MyProvidersPicker } from '@/features/streaming/components/MyProvidersPicker'
import { useActiveProviderIds } from '@/hooks/useActiveProviderIds'
import { useMovieGenres } from '@/hooks/useMovieGenres'
import { cn } from '@/lib/utils'

type ExploreFiltersPanelProps = {
  filters: ExploreFilters
  onChange: (patch: Partial<ExploreFilters>) => void
  onClear: () => void
}

const FIRST_YEAR = 1970
const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - FIRST_YEAR + 1 },
  (_, index) => CURRENT_YEAR - index,
)

const MIN_RATING_OPTIONS = [
  { value: 0, label: 'Todas' },
  { value: 6, label: '6+' },
  { value: 7, label: '7+' },
  { value: 8, label: '8+' },
]

export function ExploreFiltersPanel({ filters, onChange, onClear }: ExploreFiltersPanelProps) {
  const { data: genres = [], isLoading, isError, refetch } = useMovieGenres()
  const [isOpen, setIsOpen] = useState(false)
  const isFilteringByProvider = useActiveProviderIds(filters.onlyMine).length > 0
  const hiddenCount = [filters.year, filters.minRating, isFilteringByProvider].filter(
    Boolean,
  ).length
  const hasActiveFilters = filters.genreIds.length > 0 || hiddenCount > 0

  const toggleGenre = (genreId: number) => {
    const isSelected = filters.genreIds.includes(genreId)
    onChange({
      genreIds: isSelected
        ? filters.genreIds.filter((id) => id !== genreId)
        : [...filters.genreIds, genreId],
    })
  }

  return (
    <div className="space-y-5 lg:space-y-8">
      <section aria-labelledby="genres-title">
        <h2 id="genres-title" className="mb-2.5 text-sm font-medium text-muted">
          Gêneros
        </h2>
        {isError ? (
          <InlineError message="Os gêneros não carregaram." onRetry={() => void refetch()} />
        ) : (
          <GenreChips
            genres={genres}
            selectedIds={filters.genreIds}
            onToggle={toggleGenre}
            isLoading={isLoading}
          />
        )}
      </section>

      {filters.upcoming ? null : (
        <>
          <Button
            aria-expanded={isOpen}
            aria-controls="more-filters"
            onClick={() => setIsOpen((value) => !value)}
            className="w-full lg:hidden"
          >
            <SlidersHorizontal className="size-4" />
            {isOpen ? 'Esconder filtros' : 'Mais filtros'}
            {!isOpen && hiddenCount > 0 ? ` (${hiddenCount})` : null}
          </Button>

          <div
            id="more-filters"
            className={cn('space-y-6 lg:block lg:space-y-8', !isOpen && 'hidden')}
          >
            <div className="grid grid-cols-2 gap-4">
              <FilterSelect
                label="Ano"
                value={filters.year ?? ''}
                onChange={(value) => onChange({ year: value ? Number(value) : undefined })}
              >
                <option value="">Todos</option>
                {YEAR_OPTIONS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </FilterSelect>

              <FilterSelect
                label="Nota mínima"
                value={filters.minRating ?? 0}
                onChange={(value) => onChange({ minRating: Number(value) || undefined })}
              >
                {MIN_RATING_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </FilterSelect>
            </div>

            <MyProvidersPicker
              onlyMine={Boolean(filters.onlyMine)}
              onOnlyMineChange={(onlyMine) => onChange({ onlyMine })}
            />
          </div>
        </>
      )}

      {hasActiveFilters ? (
        <Button className="w-full" onClick={onClear}>
          Limpar filtros
        </Button>
      ) : null}
    </div>
  )
}
