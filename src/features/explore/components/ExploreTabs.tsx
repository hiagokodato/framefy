import { Link } from 'react-router-dom'

import {
  buildExploreSearchParams,
  DEFAULT_SORT,
  type ExploreFilters,
} from '@/features/explore/lib/exploreParams'
import { cn } from '@/lib/utils'

const TABS = [
  { label: 'Já estrearam', upcoming: false },
  { label: 'Em breve', upcoming: true },
]

export function ExploreTabs({ filters }: { filters: ExploreFilters }) {
  return (
    <nav aria-label="Filmes por estreia" className="mt-6 flex gap-3">
      {TABS.map(({ label, upcoming }) => {
        const isSelected = upcoming === Boolean(filters.upcoming)
        const search = buildExploreSearchParams(
          isSelected ? filters : { genreIds: filters.genreIds, sortBy: DEFAULT_SORT, upcoming },
        )

        return (
          <Link
            key={label}
            to={{ search: search.toString() }}
            preventScrollReset
            aria-current={isSelected ? 'page' : undefined}
            className={cn(
              'display flex h-11 items-center rounded-md px-3 text-2xl transition-colors',
              isSelected
                ? 'frame frame-on [--frame-gap:0px] [--frame-size:10px]'
                : 'text-muted hover:text-fg',
            )}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
