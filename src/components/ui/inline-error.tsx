import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type InlineErrorProps = {
  message: string
  onRetry: () => void
  className?: string
}

export function InlineError({ message, onRetry, className }: InlineErrorProps) {
  return (
    <div role="alert" className={cn('flex flex-wrap items-center gap-x-4 gap-y-2', className)}>
      <p>{message}</p>
      <Button size="sm" onClick={onRetry}>
        Tentar de novo
      </Button>
    </div>
  )
}
