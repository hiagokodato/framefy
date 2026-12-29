import { useMyProvidersStore } from '@/stores/myProvidersStore'

export function useActiveProviderIds(onlyMine = false): number[] {
  const ids = useMyProvidersStore((state) => state.ids)
  return onlyMine ? ids : []
}
