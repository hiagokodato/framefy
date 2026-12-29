import type { GenreCount } from '@/features/recap/lib/watchTotals'

const MAX_GENRES = 6

export function GenreBarsSkeleton() {
  return (
    <div className="mt-5 animate-pulse space-y-3">
      {Array.from({ length: MAX_GENRES }, (_, index) => (
        <div key={index} className="grid h-6 grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3">
          <div className="h-4 w-20 rounded bg-card" />
          <div className="h-4 rounded-r bg-card" style={{ width: `${90 - index * 12}%` }} />
        </div>
      ))}
    </div>
  )
}

export function GenreBars({ genres }: { genres: GenreCount[] }) {
  return (
    <ol className="mt-5 space-y-3">
      {genres.slice(0, MAX_GENRES).map(({ name, count }) => (
        <li key={name} className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3">
          <span>{name}</span>
          <span className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-4 min-w-1 rounded-r bg-primary"
              style={{ width: `calc((100% - 2.5rem) * ${count / genres[0].count})` }}
            />
            <span className="font-semibold">{count}</span>
            <span className="sr-only">{count === 1 ? 'sessão' : 'sessões'}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
