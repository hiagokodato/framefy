import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { syncTabs } from '@/lib/syncTabs'

type MyProvidersState = {
  ids: number[]
  toggle: (id: number) => void
}

export const useMyProvidersStore = create<MyProvidersState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const { ids } = get()
        set({ ids: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id] })
      },
    }),
    { name: 'framefy.providers' },
  ),
)

syncTabs(useMyProvidersStore)
