import type { DeviceDataCounts } from '@/features/backup/lib/backupFormat'
import { useDeviceDataCounts } from '@/features/backup/lib/deviceData'
import { cn } from '@/lib/utils'

const LABELS: Record<keyof DeviceDataCounts, string> = {
  favorites: 'Favoritos',
  watchlist: 'Minha lista',
  diary: 'Diário',
  providers: 'Streamings',
}

export function DeviceDataSummary({ className }: { className?: string }) {
  const counts = useDeviceDataCounts()

  return (
    <dl className={cn('grid grid-cols-2 gap-3 sm:grid-cols-4', className)}>
      {(Object.keys(LABELS) as (keyof DeviceDataCounts)[]).map((key) => (
        <div key={key} className="rounded-lg bg-card px-4 py-3.5">
          <dt className="text-sm text-muted">{LABELS[key]}</dt>
          <dd className="display mt-1 text-4xl">{counts[key].toLocaleString('pt-BR')}</dd>
        </div>
      ))}
    </dl>
  )
}
