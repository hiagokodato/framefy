import { DatabaseBackup, Search, Ticket } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button-variants'
import { PageHeader } from '@/components/ui/page-header'
import { DiaryTicket } from '@/features/diary/components/DiaryTicket'
import { groupDiaryByMonth } from '@/features/diary/lib/diaryEntries'
import { SavedMoviesEmptyState } from '@/features/library/components/SavedMoviesEmptyState'
import { useDiaryStore } from '@/stores/diaryStore'
import { parseLocalDate } from '@/utils/date'
import { formatCount } from '@/utils/movie'

function formatMonth(month: string): string {
  if (!month) return 'Sem data'
  return parseLocalDate(`${month}-01`).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  })
}

export function DiaryPage() {
  const entries = useDiaryStore((state) => state.entries)
  const months = useMemo(() => groupDiaryByMonth(entries), [entries])
  const isEmpty = entries.length === 0

  return (
    <div className="container-page pb-16 pt-6 lg:pt-10">
      <PageHeader
        title="Diário"
        description={
          isEmpty
            ? 'Os filmes que você já viu ficam aqui.'
            : `${formatCount(entries.length, 'sessão registrada', 'sessões registradas')} neste aparelho.`
        }
      >
        {isEmpty ? null : (
          <div className="flex flex-wrap gap-3">
            <Link to="/data" className={buttonVariants({ size: 'lg' })}>
              <DatabaseBackup className="size-5" />
              Fazer backup
            </Link>
            <Link to="/search" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
              <Search className="size-5" />
              Buscar um filme
            </Link>
          </div>
        )}
      </PageHeader>

      {isEmpty ? (
        <SavedMoviesEmptyState
          icon={Ticket}
          title="Seu diário está em branco"
          description="Abra a página de um filme e toque em “Já vi” para guardar a data, sua nota e um comentário."
        />
      ) : (
        <div className="mt-10 space-y-12 lg:space-y-16">
          {months.map(({ month, entries: monthEntries }) => (
            <section key={month} className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-x-12">
              <div className="lg:sticky lg:top-24 lg:self-start">
                <h2 className="display text-3xl first-letter:uppercase lg:text-4xl">
                  {formatMonth(month)}
                </h2>
                <p className="mt-1.5 text-muted">
                  {formatCount(monthEntries.length, 'sessão', 'sessões')}
                </p>
              </div>
              <ul className="mt-5 space-y-4 lg:mt-0">
                {monthEntries.map((entry) => (
                  <li key={entry.id}>
                    <DiaryTicket entry={entry} showMovie />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
