// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'

import { useMyProvidersStore } from '@/stores/myProvidersStore'

beforeEach(() => {
  localStorage.clear()
  useMyProvidersStore.setState({ ids: [] })
})

describe('useMyProvidersStore', () => {
  it('adds a service at the end and removes it when toggled again', () => {
    const { toggle } = useMyProvidersStore.getState()

    toggle(8)
    toggle(337)
    expect(useMyProvidersStore.getState().ids).toEqual([8, 337])

    toggle(8)
    expect(useMyProvidersStore.getState().ids).toEqual([337])
  })

  it('saves the services in localStorage', () => {
    useMyProvidersStore.getState().toggle(8)

    expect(JSON.parse(localStorage.getItem('framefy.providers') ?? 'null').state).toEqual({
      ids: [8],
    })
  })
})
