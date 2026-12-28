// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useDiaryStore } from '@/stores/diaryStore'
import { savedMovie } from '@/test/fixtures'

const FIRST_TIME = new Date(2026, 11, 28, 15, 0).getTime()
const log = { watchedOn: '2026-12-20', rating: 4.5, note: 'Ótimo.' }
const emptyLog = { watchedOn: null, rating: null, note: '' }

beforeEach(() => {
  localStorage.clear()
  useDiaryStore.setState({ entries: [] })
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(FIRST_TIME)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useDiaryStore', () => {
  it('logs each session at the top of the diary, also for a movie watched again', () => {
    useDiaryStore.getState().add(savedMovie(1), log)
    vi.setSystemTime(FIRST_TIME + 60_000)
    useDiaryStore.getState().add(savedMovie(1), emptyLog)

    expect(useDiaryStore.getState().entries).toEqual([
      { id: FIRST_TIME + 60_000, movie: savedMovie(1), ...emptyLog },
      { id: FIRST_TIME, movie: savedMovie(1), ...log },
    ])
  })

  it('changes only the session being edited', () => {
    useDiaryStore.getState().add(savedMovie(1), log)
    vi.setSystemTime(FIRST_TIME + 60_000)
    useDiaryStore.getState().add(savedMovie(2), log)

    useDiaryStore.getState().update(FIRST_TIME, { watchedOn: '2026-12-21', rating: 5, note: '' })

    expect(useDiaryStore.getState().entries).toEqual([
      { id: FIRST_TIME + 60_000, movie: savedMovie(2), ...log },
      { id: FIRST_TIME, movie: savedMovie(1), watchedOn: '2026-12-21', rating: 5, note: '' },
    ])
  })

  it('removes a session', () => {
    useDiaryStore.getState().add(savedMovie(1), log)

    useDiaryStore.getState().remove(FIRST_TIME)

    expect(useDiaryStore.getState().entries).toEqual([])
  })

  it('saves the diary in localStorage', () => {
    useDiaryStore.getState().add(savedMovie(1), log)

    expect(JSON.parse(localStorage.getItem('framefy.diary') ?? 'null').state).toEqual({
      entries: [{ id: FIRST_TIME, movie: savedMovie(1), ...log }],
    })
  })
})
