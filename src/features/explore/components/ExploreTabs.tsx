import { LinkTabs } from '@/components/ui/link-tabs'
import {
  buildExploreSearchParams,
  DEFAULT_SORT,
  type ExploreFilters,
} from '@/features/explore/lib/exploreParams'

const TABS = [
  { label: 'Já estrearam', upcoming: false },
  { label: 'Em breve', upcoming: true },
]

export function ExploreTabs({ filters }: { filters: ExploreFilters }) {
  const tabs = TABS.map(({ label, upcoming }) => {
    const isSelected = upcoming === Boolean(filters.upcoming)
    const search = buildExploreSearchParams(
      isSelected ? filters : { genreIds: filters.genreIds, sortBy: DEFAULT_SORT, upcoming },
    )
    return { label, search: search.toString(), isSelected }
  })

  return <LinkTabs label="Filmes por estreia" tabs={tabs} />
}
