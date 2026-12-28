import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { syncTabs } from '@/lib/syncTabs'
import { applyThemeClass, resolveTheme, type ThemeMode, type ThemePreference } from '@/utils/theme'

export type { ThemeMode, ThemePreference }

type ThemeState = {
  preference: ThemePreference
  setPreference: (preference: ThemePreference) => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      preference: 'system',
      setPreference: (preference) => set({ preference }),
    }),
    {
      name: 'framefy.theme',
      version: 2,
      migrate: (persisted) => {
        const state = persisted as { preference?: ThemePreference; mode?: ThemeMode }
        if (state?.preference) return { preference: state.preference }
        if (state?.mode) return { preference: state.mode }
        return { preference: 'system' }
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return
        applyThemeClass(resolveTheme(state.preference))
      },
    },
  ),
)

syncTabs(useThemeStore)
