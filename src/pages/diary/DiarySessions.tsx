import { DiaryTicket } from '@/features/diary/components/DiaryTicket'
import { groupDiaryByMonth } from '@/features/diary/lib/diaryEntries'
import type { DiaryEntry } from '@/types/diary'
import { parseLocalDate } from '@/utils/date'
import { formatCount } from '@/utils/movie'

function formatMonth(month: string): string {
  if (!month) return 'Sem data'
  return parseLocalDate(`${month}-01`).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  })
}

export function DiarySessions({ entries }: { entries: DiaryEntry[] }) {
  return (
    <div className="mt-10 space-y-12 lg:space-y-16">
      {groupDiaryByMonth(entries).map(({ month, entries: monthEntries }) => (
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
  )
}
