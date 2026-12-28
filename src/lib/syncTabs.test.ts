// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'

import { syncTabs } from '@/lib/syncTabs'

function fakeStore(name: string) {
  return { persist: { getOptions: () => ({ name }), rehydrate: vi.fn() } }
}

// What the browser fires in this tab when another tab of the site changes localStorage.
const saveInAnotherTab = (key: string) => window.dispatchEvent(new StorageEvent('storage', { key }))

describe('syncTabs', () => {
  it('reloads the store from localStorage when another tab saves it', () => {
    const store = fakeStore('framefy.sync-a')
    syncTabs(store)

    saveInAnotherTab('framefy.sync-a')

    expect(store.persist.rehydrate).toHaveBeenCalledTimes(1)
  })

  it('ignores what other tabs save under other keys', () => {
    const store = fakeStore('framefy.sync-b')
    syncTabs(store)

    saveInAnotherTab('framefy.something-else')

    expect(store.persist.rehydrate).not.toHaveBeenCalled()
  })
})
