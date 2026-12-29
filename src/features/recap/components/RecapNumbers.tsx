import { formatRating, formatRuntime } from '@/utils/movie'

type RecapNumbersProps = {
  minutes: number
  isTimePending: boolean
  movieCount: number
  sessionCount: number
  averageRating: number | null
}

export function RecapNumbers({
  minutes,
  isTimePending,
  movieCount,
  sessionCount,
  averageRating,
}: RecapNumbersProps) {
  const numbers = [
    { label: 'Filmes', value: movieCount.toLocaleString('pt-BR') },
    { label: 'Sessões', value: sessionCount.toLocaleString('pt-BR') },
    { label: 'Nota média', value: averageRating === null ? '–' : formatRating(averageRating) },
  ]

  return (
    <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-6 [align-items:last_baseline] lg:gap-x-16">
      <div className="basis-full lg:basis-auto">
        <dt className="text-fg/85">Tempo assistindo</dt>
        <dd className="display mt-1 text-7xl sm:text-8xl lg:text-9xl">
          {isTimePending ? (
            <span className="inline-block w-[3.7em] animate-pulse rounded-lg bg-fg/10">
              <span className="sr-only">Carregando…</span>
              &nbsp;
            </span>
          ) : (
            (formatRuntime(minutes) ?? '–')
          )}
        </dd>
      </div>
      {numbers.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-fg/85">{label}</dt>
          <dd className="display mt-1 text-5xl lg:text-6xl">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
