type PersistedStore = {
  persist: {
    getOptions: () => { name?: string }
    rehydrate: () => Promise<void> | void
  }
}

export function syncTabs(store: PersistedStore) {
  window.addEventListener('storage', (event) => {
    if (event.key === store.persist.getOptions().name) void store.persist.rehydrate()
  })
}
