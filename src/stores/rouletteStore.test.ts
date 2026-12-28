import { beforeEach, describe, expect, it } from 'vitest'

import { useRouletteStore } from '@/stores/rouletteStore'
import { savedMovie } from '@/test/fixtures'

beforeEach(() => {
  useRouletteStore.getState().clearFilters()
})

describe('useRouletteStore', () => {
  it('keeps the filters when a winner is drawn', () => {
    useRouletteStore.getState().setFilters({ maxRuntime: 120, moodId: 'happy' })

    useRouletteStore.getState().setWinner(savedMovie(1))

    expect(useRouletteStore.getState()).toMatchObject({
      maxRuntime: 120,
      moodId: 'happy',
      onlyMine: false,
      winner: savedMovie(1),
    })
  })

  it('forgets the winner when a filter changes, as it may no longer match', () => {
    useRouletteStore.getState().setFilters({ moodId: 'scary' })
    useRouletteStore.getState().setWinner(savedMovie(1))

    useRouletteStore.getState().setFilters({ onlyMine: true })

    expect(useRouletteStore.getState()).toMatchObject({
      maxRuntime: null,
      moodId: 'scary',
      onlyMine: true,
      winner: null,
    })
  })

  it('clears every filter and the winner', () => {
    useRouletteStore.getState().setFilters({ maxRuntime: 90, moodId: 'thrill', onlyMine: true })
    useRouletteStore.getState().setWinner(savedMovie(1))

    useRouletteStore.getState().clearFilters()

    expect(useRouletteStore.getState()).toMatchObject({
      maxRuntime: null,
      moodId: null,
      onlyMine: false,
      winner: null,
    })
  })
})
