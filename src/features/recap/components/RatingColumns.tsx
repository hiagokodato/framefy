import { formatStars, MAX_STARS } from '@/features/diary/lib/rating'
import type { RatingCount } from '@/features/recap/lib/yearRecap'
import { formatCount } from '@/utils/movie'

export function RatingColumns({ ratings }: { ratings: RatingCount[] }) {
  const maxCount = Math.max(...ratings.map(({ count }) => count))

  return (
    <ol className="mt-5 grid h-44 grid-cols-10">
      {ratings.map(({ stars, count }) => (
        <li key={stars} className="flex flex-col justify-end text-center">
          <span className="sr-only">
            {`${formatStars(stars)} de ${MAX_STARS}: ${formatCount(count, 'sessão', 'sessões')}`}
          </span>
          {count > 0 ? (
            <>
              <span aria-hidden="true" className="text-sm font-semibold">
                {count}
              </span>
              <span
                aria-hidden="true"
                className="mx-auto mt-1 w-3/5 max-w-6 rounded-t bg-star"
                style={{ height: `calc((100% - 3.5rem) * ${count / maxCount})` }}
              />
            </>
          ) : null}
          <span aria-hidden="true" className="border-t border-border pt-1.5 text-xs text-muted">
            {formatStars(stars)}
          </span>
        </li>
      ))}
    </ol>
  )
}
