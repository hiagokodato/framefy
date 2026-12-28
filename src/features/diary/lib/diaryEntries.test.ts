import { describe, expect, it } from 'vitest'

import { groupDiaryByMonth, sortDiaryEntries } from '@/features/diary/lib/diaryEntries'
import { diaryEntry } from '@/test/fixtures'
import type { DiaryEntry } from '@/types/diary'

const ids = (entries: DiaryEntry[]) => entries.map((entry) => entry.id)

describe('sortDiaryEntries', () => {
  it('puts the latest watch date first and undated entries last', () => {
    const entries = [
      diaryEntry(1, { watchedOn: '2026-11-03' }),
      diaryEntry(2, { watchedOn: null }),
      diaryEntry(3, { watchedOn: '2026-12-20' }),
      diaryEntry(4, { watchedOn: '2025-01-15' }),
    ]

    expect(ids(sortDiaryEntries(entries))).toEqual([3, 1, 4, 2])
  })

  it('puts the entry logged last first among those of the same day', () => {
    const entries = [
      diaryEntry(100, { watchedOn: '2026-12-20' }),
      diaryEntry(300, { watchedOn: '2026-12-20' }),
      diaryEntry(200, { watchedOn: '2026-12-20' }),
      diaryEntry(5, { watchedOn: null }),
      diaryEntry(9, { watchedOn: null }),
    ]

    expect(ids(sortDiaryEntries(entries))).toEqual([300, 200, 100, 9, 5])
  })

  it('returns a new list and leaves the given one as it was', () => {
    const entries = [
      diaryEntry(1, { watchedOn: '2026-01-01' }),
      diaryEntry(2, { watchedOn: '2026-02-01' }),
    ]

    expect(sortDiaryEntries(entries)).not.toBe(entries)
    expect(ids(entries)).toEqual([1, 2])
  })
})

describe('groupDiaryByMonth', () => {
  it('groups the entries by month, latest first, with undated entries at the end', () => {
    const entries = [
      diaryEntry(1, { watchedOn: '2026-11-03' }),
      diaryEntry(2, { watchedOn: null }),
      diaryEntry(3, { watchedOn: '2026-12-20' }),
      diaryEntry(4, { watchedOn: '2026-11-28' }),
      diaryEntry(5, { watchedOn: '2025-12-31' }),
    ]

    const months = groupDiaryByMonth(entries).map(({ month, entries: items }) => [
      month,
      ids(items),
    ])

    expect(months).toEqual([
      ['2026-12', [3]],
      ['2026-11', [4, 1]],
      ['2025-12', [5]],
      ['', [2]],
    ])
  })

  it('returns no months for an empty diary', () => {
    expect(groupDiaryByMonth([])).toEqual([])
  })
})
