import type { DiaryEntry } from '@/types/diary'

export type DiaryMonth = {
  month: string
  entries: DiaryEntry[]
}

export function sortDiaryEntries(entries: DiaryEntry[]): DiaryEntry[] {
  return [...entries].sort(
    (a, b) => (b.watchedOn ?? '').localeCompare(a.watchedOn ?? '') || b.id - a.id,
  )
}

export function groupDiaryByMonth(entries: DiaryEntry[]): DiaryMonth[] {
  const byMonth = new Map<string, DiaryEntry[]>()

  for (const entry of sortDiaryEntries(entries)) {
    const month = entry.watchedOn?.slice(0, 7) ?? ''
    byMonth.set(month, [...(byMonth.get(month) ?? []), entry])
  }

  return [...byMonth].map(([month, items]) => ({ month, entries: items }))
}
