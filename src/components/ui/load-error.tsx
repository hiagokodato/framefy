import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TmdbApiError } from '@/services/tmdb'

type LoadErrorProps = {
  title: string
  error: unknown
  onRetry: () => void
  className?: string
}

export function LoadError({ title, error, onRetry, className }: LoadErrorProps) {
  return (
    <div role="alert" className={cn('max-w-xl', className)}>
      <h2 className="display text-3xl">{title}</h2>
      <p className="mt-2 text-muted">
        {error instanceof TmdbApiError ? error.message : 'Tente de novo em alguns minutos.'}
      </p>
      <Button className="mt-5" onClick={onRetry}>
        Tentar de novo
      </Button>
    </div>
  )
}
