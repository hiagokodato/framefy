import { Star } from 'lucide-react'

import { formatRating } from '@/utils/movie'

export function Rating({ value }: { value: number }) {
  if (value <= 0) return null

  return (
    <span className="inline-flex items-center gap-1 font-semibold text-fg">
      <Star aria-hidden="true" className="size-[1em] fill-star text-star" />
      <span className="sr-only">Nota</span>
      {formatRating(value)}
    </span>
  )
}
