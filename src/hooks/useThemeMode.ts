import { useSyncExternalStore } from 'react'

import { useThemeStore } from '@/stores/themeStore'
import { getSystemTheme, subscribeToSystemTheme, type ThemeMode } from '@/utils/theme'

export function useThemeMode(): ThemeMode {
  const preference = useThemeStore((state) => state.preference)
  const systemTheme = useSyncExternalStore(subscribeToSystemTheme, getSystemTheme)
  return preference === 'system' ? systemTheme : preference
}
