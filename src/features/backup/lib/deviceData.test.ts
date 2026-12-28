// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'

import { readDeviceData, restoreToDevice } from '@/features/backup/lib/deviceData'
import { useDiaryStore } from '@/stores/diaryStore'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { useMyProvidersStore } from '@/stores/myProvidersStore'
import { useWatchlistStore } from '@/stores/watchlistStore'
import { diaryEntry, savedMovie } from '@/test/fixtures'

beforeEach(() => {
  localStorage.clear()
  useFavoritesStore.setState({ items: [savedMovie(1)] })
  useWatchlistStore.setState({ items: [] })
  useDiaryStore.setState({ entries: [diaryEntry(10)] })
  useMyProvidersStore.setState({ ids: [8] })
})

describe('readDeviceData', () => {
  it('reads every list saved on the device', () => {
    expect(readDeviceData()).toEqual({
      favorites: [savedMovie(1)],
      watchlist: [],
      diary: [diaryEntry(10)],
      providers: [8],
    })
  })
})

describe('restoreToDevice', () => {
  it('adds what is new to every list and says how much was added', () => {
    const added = restoreToDevice({
      favorites: [savedMovie(1, { title: 'Do backup' }), savedMovie(2)],
      watchlist: [savedMovie(3)],
      diary: [diaryEntry(10, { note: 'Do backup' }), diaryEntry(11)],
      providers: [8, 337],
    })

    expect(added).toEqual({ favorites: 1, watchlist: 1, diary: 1, providers: 1 })
    expect(readDeviceData()).toEqual({
      favorites: [savedMovie(1), savedMovie(2)],
      watchlist: [savedMovie(3)],
      diary: [diaryEntry(10), diaryEntry(11)],
      providers: [8, 337],
    })
  })

  it('saves the result in localStorage, where reloads and other tabs read it', () => {
    restoreToDevice({ favorites: [savedMovie(2)], watchlist: [], diary: [], providers: [119] })

    const saved = (key: string) => JSON.parse(localStorage.getItem(key) ?? 'null')?.state
    expect(saved('framefy.favorites')).toEqual({ items: [savedMovie(1), savedMovie(2)] })
    expect(saved('framefy.providers')).toEqual({ ids: [8, 119] })
  })
})
