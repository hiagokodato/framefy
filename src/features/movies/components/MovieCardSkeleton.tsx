import { cn } from '@/lib/utils'

type MovieCardSkeletonProps = {
  className?: string
}

export function MovieCardSkeleton({ className }: MovieCardSkeletonProps) {
  return (
    <div className={cn('animate-pulse', className)}>
      <div className="aspect-[2/3] rounded-md bg-card" />
      <div className="mt-3 h-4 w-4/5 rounded bg-card" />
      <div className="mt-2 h-3.5 w-2/5 rounded bg-card" />
    </div>
  )
}
