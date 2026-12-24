import { Rating } from '@/features/movies/components/Rating'
import { cn } from '@/lib/utils'

type MovieFactsProps = {
  rating: number
  facts: (string | null | undefined)[]
  className?: string
}

export function MovieFacts({ rating, facts, className }: MovieFactsProps) {
  return (
    <p className={cn('flex flex-wrap items-center gap-x-4 gap-y-1 text-fg/90', className)}>
      <Rating value={rating} />
      {facts.filter(Boolean).map((fact) => (
        <span key={fact}>{fact}</span>
      ))}
    </p>
  )
}
