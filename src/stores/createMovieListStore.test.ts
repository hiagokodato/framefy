// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'

import { createMovieListStore } from '@/stores/createMovieListStore'
import { savedMovie } from '@/test/fixtures'

const KEY = 'framefy.test-list'

const ids = (store: ReturnType<typeof createMovieListStore>) =>
  store.getState().items.map((item) => item.id)

beforeEach(() => {
  localStorage.clear()
})

describe('createMovieListStore', () => {
  it('adds a movie to the top of the list, once', () => {
    const store = createMovieListStore(KEY)

    store.getState().add(savedMovie(1))
    store.getState().add(savedMovie(2))
    store.getState().add(savedMovie(1))

    expect(ids(store)).toEqual([2, 1])
  })

  it('removes a movie', () => {
    const store = createMovieListStore(KEY)
    store.getState().add(savedMovie(1))
    store.getState().add(savedMovie(2))

    store.getState().remove(1)

    expect(ids(store)).toEqual([2])
  })

  it('toggles a movie in and out of the list', () => {
    const store = createMovieListStore(KEY)

    store.getState().toggle(savedMovie(1))
    expect(store.getState().has(1)).toBe(true)

    store.getState().toggle(savedMovie(1))
    expect(store.getState().has(1)).toBe(false)
  })

  it('saves the list in localStorage', () => {
    const store = createMovieListStore(KEY)

    store.getState().add(savedMovie(1))

    expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual({
      state: { items: [savedMovie(1)] },
      version: 0,
    })
  })

  it('starts with the list saved before', () => {
    localStorage.setItem(KEY, JSON.stringify({ state: { items: [savedMovie(7)] }, version: 0 }))

    expect(ids(createMovieListStore(KEY))).toEqual([7])
  })

  it('shows the list another tab saved', () => {
    const store = createMovieListStore(KEY)
    const saved = JSON.stringify({ state: { items: [savedMovie(3)] }, version: 0 })

    localStorage.setItem(KEY, saved)
    window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: saved }))

    expect(ids(store)).toEqual([3])
  })
})
