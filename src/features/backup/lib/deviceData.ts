import {
  mergeDeviceData,
  type DeviceData,
  type DeviceDataCounts,
} from '@/features/backup/lib/backupFormat'
import { useDiaryStore } from '@/stores/diaryStore'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { useMyProvidersStore } from '@/stores/myProvidersStore'
import { useWatchlistStore } from '@/stores/watchlistStore'

export function readDeviceData(): DeviceData {
  return {
    favorites: useFavoritesStore.getState().items,
    watchlist: useWatchlistStore.getState().items,
    diary: useDiaryStore.getState().entries,
    providers: useMyProvidersStore.getState().ids,
  }
}

function writeDeviceData(data: DeviceData) {
  useFavoritesStore.setState({ items: data.favorites })
  useWatchlistStore.setState({ items: data.watchlist })
  useDiaryStore.setState({ entries: data.diary })
  useMyProvidersStore.setState({ ids: data.providers })
}

// Saves the merged data through the stores, so it is written to localStorage and reaches other
// open tabs like any other change.
export function restoreToDevice(incoming: DeviceData): DeviceDataCounts {
  const current = readDeviceData()
  const { data, added } = mergeDeviceData(current, incoming)

  try {
    writeDeviceData(data)
  } catch (error) {
    writeDeviceData(current)
    throw error
  }

  return added
}

export function useDeviceDataCounts(): DeviceDataCounts {
  return {
    favorites: useFavoritesStore((state) => state.items.length),
    watchlist: useWatchlistStore((state) => state.items.length),
    diary: useDiaryStore((state) => state.entries.length),
    providers: useMyProvidersStore((state) => state.ids.length),
  }
}
