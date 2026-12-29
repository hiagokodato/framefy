import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getToday, getTomorrow, isIsoDate, parseLocalDate } from '@/utils/date'

// The tests run in Brazil's time zone (vite.config.ts), where 22:30 is already the next day in UTC.

describe('parseLocalDate', () => {
  it('reads the date as midnight where the visitor is', () => {
    const date = parseLocalDate('2024-03-10')

    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([
      2024, 2, 10, 0,
    ])
  })
})

describe('isIsoDate', () => {
  it.each(['2024-02-29', '1999-12-31', '2018-11-04'])('accepts %s', (date) => {
    expect(isIsoDate(date)).toBe(true)
  })

  it.each(['2024-02-31', '2023-02-29', '2024-99-99', '2024-1-5', 'NaN-NaN-NaN', ''])(
    'refuses %o, which is not a day of the calendar',
    (date) => {
      expect(isIsoDate(date)).toBe(false)
    },
  )
})

describe('getToday and getTomorrow', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('use the day where the visitor is, also late at night', () => {
    vi.setSystemTime(new Date(2026, 11, 28, 22, 30))

    expect(getToday()).toBe('2026-12-28')
    expect(getTomorrow()).toBe('2026-12-29')
  })

  it('write months and days with two digits', () => {
    vi.setSystemTime(new Date(2026, 0, 5, 9, 0))

    expect(getToday()).toBe('2026-01-05')
  })

  it('move on to the next month and year', () => {
    vi.setSystemTime(new Date(2026, 11, 31, 12, 0))
    expect(getTomorrow()).toBe('2027-01-01')

    vi.setSystemTime(new Date(2028, 1, 28, 12, 0))
    expect(getTomorrow()).toBe('2028-02-29')
  })
})
