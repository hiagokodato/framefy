import { CalendarDays } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'

import { FilterSelect } from '@/components/ui/filter-select'
import { InlineError } from '@/components/ui/inline-error'
import { SavedMoviesEmptyState } from '@/features/library/components/SavedMoviesEmptyState'
import { GenreBars, GenreBarsSkeleton } from '@/features/recap/components/GenreBars'
import { LikedMovies } from '@/features/recap/components/LikedMovies'
import { RatingColumns } from '@/features/recap/components/RatingColumns'
import { RecapImageSection } from '@/features/recap/components/RecapImageSection'
import { RecapNumbers } from '@/features/recap/components/RecapNumbers'
import { getDiaryYears } from '@/features/recap/lib/yearRecap'
import { useYearRecap } from '@/hooks/useYearRecap'
import { useDiaryStore } from '@/stores/diaryStore'
import { formatCount } from '@/utils/movie'

const IMAGE_GENRES = 3
const IMAGE_POSTERS = 3

type YearRecapProps = {
  year: string
  years: string[]
  undatedCount: number
  onYearChange: (year: string) => void
}

function YearRecap({ year, years, undatedCount, onYearChange }: YearRecapProps) {
  const recap = useYearRecap(year)
  const { sessions, movies, ratings, averageRating, minutes, genres } = recap
  const { pendingCount, failedCount, withoutRuntimeCount, retryFailed } = recap
  const isPending = pendingCount > 0
  const isComplete = !isPending && failedCount === 0

  const notes: string[] = []
  if (undatedCount > 0) {
    notes.push(
      `${formatCount(undatedCount, 'sessão sem data ficou', 'sessões sem data ficaram')} de fora.`,
    )
  }
  if (!isPending && withoutRuntimeCount > 0) {
    notes.push(
      `O tempo não inclui ${formatCount(withoutRuntimeCount, 'filme', 'filmes')} sem duração no TMDB.`,
    )
  }

  return (
    <>
      <section className="dark curtain curtain-top mt-8 text-fg">
        <div className="container-page py-9 lg:py-14">
          <div className="flex items-end justify-between gap-5">
            <h2 className="display text-4xl sm:text-5xl lg:text-6xl">Seu {year} em filmes</h2>
            {years.length > 1 ? (
              <FilterSelect
                label="Ano"
                value={year}
                onChange={onYearChange}
                className="w-28 shrink-0"
              >
                {years.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </FilterSelect>
            ) : null}
          </div>

          <RecapNumbers
            minutes={minutes}
            isTimePending={isPending}
            movieCount={movies.length}
            sessionCount={sessions.length}
            averageRating={averageRating}
          />

          {failedCount > 0 && !isPending ? (
            <InlineError
              message={
                failedCount === movies.length
                  ? 'As horas e os gêneros não carregaram.'
                  : `As horas e os gêneros estão incompletos: ${formatCount(failedCount, 'filme não carregou', 'filmes não carregaram')}.`
              }
              onRetry={retryFailed}
              className="mt-7"
            />
          ) : null}
          {notes.length > 0 ? (
            <p className="mt-7 max-w-2xl text-pretty text-sm text-fg/85">{notes.join(' ')}</p>
          ) : null}
        </div>
      </section>

      <div className="space-y-12 pt-10 lg:space-y-16 lg:pt-14">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:gap-16">
          {isPending || genres.length > 0 ? (
            <section>
              <h2 className="display text-3xl lg:text-4xl">Gêneros mais vistos</h2>
              {isPending ? <GenreBarsSkeleton /> : <GenreBars genres={genres} />}
            </section>
          ) : null}
          {averageRating === null ? null : (
            <section>
              <h2 className="display text-3xl lg:text-4xl">Suas notas</h2>
              <RatingColumns ratings={ratings} />
            </section>
          )}
        </div>

        <LikedMovies movies={movies} />

        {isComplete ? (
          <RecapImageSection
            key={year}
            content={{
              year,
              minutes,
              movieCount: movies.length,
              sessionCount: sessions.length,
              averageRating,
              genres: genres.slice(0, IMAGE_GENRES),
              posterPaths: movies
                .flatMap(({ movie }) => movie.poster_path ?? [])
                .slice(0, IMAGE_POSTERS),
            }}
          />
        ) : null}
      </div>
    </>
  )
}

export function DiaryRecap() {
  const [searchParams, setSearchParams] = useSearchParams()
  const diary = useDiaryStore((state) => state.entries)
  const years = getDiaryYears(diary)
  const year = years.find((option) => option === searchParams.get('year')) ?? years.at(0)

  if (!year) {
    return (
      <div className="container-page">
        <SavedMoviesEmptyState
          icon={CalendarDays}
          title="Faltam as datas"
          description="A retrospectiva usa o dia em que você viu cada filme. Edite um registro do diário e preencha a data."
          action={{ to: { search: '' }, label: 'Ver o diário' }}
        />
      </div>
    )
  }

  return (
    <YearRecap
      year={year}
      years={years}
      undatedCount={diary.filter((entry) => !entry.watchedOn).length}
      onYearChange={(next) =>
        setSearchParams({ tab: 'recap', year: next }, { preventScrollReset: true })
      }
    />
  )
}
