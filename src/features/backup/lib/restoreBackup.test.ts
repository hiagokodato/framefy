// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  BACKUP_VERSION,
  MAX_BACKUP_BYTES,
  type DeviceData,
} from '@/features/backup/lib/backupFormat'
import { readDeviceData } from '@/features/backup/lib/deviceData'
import { restoreBackup } from '@/features/backup/lib/restoreBackup'
import { useDiaryStore } from '@/stores/diaryStore'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { useMyProvidersStore } from '@/stores/myProvidersStore'
import { useWatchlistStore } from '@/stores/watchlistStore'
import { diaryEntry, savedMovie } from '@/test/fixtures'

const backupFile = (lists: Partial<Record<keyof DeviceData, unknown[]>>) =>
  new File([JSON.stringify({ app: 'framefy', version: BACKUP_VERSION, ...lists })], 'backup.json')

beforeEach(() => {
  localStorage.clear()
  useFavoritesStore.setState({ items: [savedMovie(1)] })
  useWatchlistStore.setState({ items: [] })
  useDiaryStore.setState({ entries: [] })
  useMyProvidersStore.setState({ ids: [] })
})

describe('restoreBackup', () => {
  it('says how much was added to each list', async () => {
    const file = backupFile({
      favorites: [savedMovie(1), savedMovie(2)],
      watchlist: [savedMovie(3), savedMovie(4)],
      diary: [diaryEntry(5)],
    })

    await expect(restoreBackup(file)).resolves.toEqual({
      kind: 'success',
      text: 'Backup restaurado: +1 favorito, +2 filmes na Minha lista e +1 sessão no diário.',
    })
  })

  it('says when there was nothing new, and what was left out', async () => {
    await expect(restoreBackup(backupFile({ favorites: [savedMovie(1), null] }))).resolves.toEqual({
      kind: 'success',
      text: 'Backup lido. Tudo o que ele tem já estava neste aparelho. 1 item com problema ficou de fora.',
    })
  })

  it.each([
    ['is not a backup', new File(['{}'], 'other.json'), 'não é um backup do Framefy'],
    ['is too big', { size: MAX_BACKUP_BYTES + 1 } as File, 'é grande demais'],
    [
      'cannot be read',
      { size: 1, text: () => Promise.reject(new Error('NotReadableError')) } as unknown as File,
      'Não foi possível ler o arquivo',
    ],
  ])('refuses a file that %s', async (_, file, reason) => {
    await expect(restoreBackup(file)).resolves.toEqual({
      kind: 'error',
      text: expect.stringContaining(reason),
    })
  })

  it('changes nothing when the browser has no room for the backup', async () => {
    const before = readDeviceData()
    const save = Storage.prototype.setItem
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === 'framefy.diary' && value.includes('Filme 5')) {
        throw new DOMException('The quota has been exceeded.', 'QuotaExceededError')
      }
      save.call(this, key, value)
    })

    const message = await restoreBackup(
      backupFile({ favorites: [savedMovie(2)], diary: [diaryEntry(5)], providers: [8] }),
    )

    expect(message).toEqual({
      kind: 'error',
      text: 'O navegador não conseguiu guardar o backup, talvez por falta de espaço. Nada foi alterado.',
    })
    expect(readDeviceData()).toEqual(before)
    expect(localStorage.getItem('framefy.favorites')).not.toContain('Filme 2')
  })
})
