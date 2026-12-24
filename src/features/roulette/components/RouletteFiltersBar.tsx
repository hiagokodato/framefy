import { Link } from 'react-router-dom'

import { FilterSelect } from '@/components/ui/filter-select'
import { isMoodId, MOODS } from '@/features/mood/lib/moods'
import { OnlyMineToggle } from '@/features/streaming/components/OnlyMineToggle'
import { useMyProvidersStore } from '@/stores/myProvidersStore'
import { useRouletteStore } from '@/stores/rouletteStore'

const RUNTIME_OPTIONS = [
  { value: 90, label: 'Até 1h30' },
  { value: 120, label: 'Até 2h' },
  { value: 150, label: 'Até 2h30' },
]

export function RouletteFiltersBar() {
  const { maxRuntime, moodId, onlyMine, setFilters } = useRouletteStore()
  const hasProviders = useMyProvidersStore((state) => state.ids.length > 0)

  return (
    <section
      aria-label="Filtros da roleta"
      className="mx-auto mt-8 grid max-w-3xl grid-cols-2 items-end gap-4 text-left md:grid-cols-[1fr_1fr_auto] md:gap-6"
    >
      <FilterSelect
        label="Tempo disponível"
        value={maxRuntime ?? ''}
        onChange={(value) => setFilters({ maxRuntime: value ? Number(value) : null })}
      >
        <option value="">Qualquer</option>
        {RUNTIME_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </FilterSelect>

      <FilterSelect
        label="Humor"
        value={moodId ?? ''}
        onChange={(value) => setFilters({ moodId: isMoodId(value) ? value : null })}
      >
        <option value="">Qualquer</option>
        {MOODS.map((mood) => (
          <option key={mood.id} value={mood.id}>
            {mood.label}
          </option>
        ))}
      </FilterSelect>

      <div className="col-span-2 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1 md:col-span-1">
        <OnlyMineToggle
          checked={onlyMine}
          onChange={(checked) => setFilters({ onlyMine: checked })}
        />
        {hasProviders ? null : (
          <Link
            to="/explore"
            className="rounded text-[15px] font-medium underline underline-offset-4 hover:text-frame"
          >
            Escolher streamings
          </Link>
        )}
      </div>
    </section>
  )
}
