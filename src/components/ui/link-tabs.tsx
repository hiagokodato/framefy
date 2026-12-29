import { Link } from 'react-router-dom'

import { cn } from '@/lib/utils'

type LinkTab = {
  label: string
  search: string
  isSelected: boolean
}

type LinkTabsProps = {
  label: string
  tabs: LinkTab[]
}

export function LinkTabs({ label, tabs }: LinkTabsProps) {
  return (
    <nav aria-label={label} className="mt-6 flex gap-3">
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          to={{ search: tab.search }}
          preventScrollReset
          aria-current={tab.isSelected ? 'page' : undefined}
          className={cn(
            'display flex h-11 items-center rounded-md px-3 text-2xl transition-colors',
            tab.isSelected
              ? 'frame frame-on [--frame-gap:0px] [--frame-size:10px]'
              : 'text-muted hover:text-fg',
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
