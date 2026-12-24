import { Star } from 'lucide-react'

import { MAX_STARS } from '@/features/diary/lib/rating'
import { cn } from '@/lib/utils'

type StarsProps = {
  value: number
  className?: string
}

function StarRow({ className }: { className: string }) {
  return (
    <span className={cn('flex w-max', className)}>
      {Array.from({ length: MAX_STARS }, (_, index) => (
        <Star key={index} className="size-[1em] shrink-0" strokeWidth={1.75} />
      ))}
    </span>
  )
}

export function Stars({ value, className }: StarsProps) {
  return (
    <span aria-hidden="true" className={cn('relative inline-flex shrink-0', className)}>
      <StarRow className="text-muted" />
      <span
        className="absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${(value / MAX_STARS) * 100}%` }}
      >
        <StarRow className="text-star [&>svg]:fill-current" />
      </span>
    </span>
  )
}
