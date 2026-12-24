import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

type FilterSelectProps = {
  label: string
  value: string | number
  onChange: (value: string) => void
  children: ReactNode
  className?: string
}

export function FilterSelect({ label, value, onChange, children, className }: FilterSelectProps) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block text-sm font-medium text-muted">{label}</span>
      <span className="relative block">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full cursor-pointer appearance-none rounded-md border border-border bg-card pl-3.5 pr-10 text-base transition-colors hover:border-muted/60"
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
      </span>
    </label>
  )
}
