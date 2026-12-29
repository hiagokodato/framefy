import {
  MAX_BACKUP_BYTES,
  parseBackupFile,
  type DeviceDataCounts,
} from '@/features/backup/lib/backupFormat'
import { restoreToDevice } from '@/features/backup/lib/deviceData'
import { formatCount } from '@/utils/movie'

export type BackupMessage = { kind: 'success' | 'error'; text: string }

const ADDED_LABELS: { list: keyof DeviceDataCounts; singular: string; plural: string }[] = [
  { list: 'favorites', singular: 'favorito', plural: 'favoritos' },
  { list: 'watchlist', singular: 'filme na Minha lista', plural: 'filmes na Minha lista' },
  { list: 'diary', singular: 'sessão no diário', plural: 'sessões no diário' },
  { list: 'providers', singular: 'streaming', plural: 'streamings' },
]

const listFormat = new Intl.ListFormat('pt-BR', { style: 'long', type: 'conjunction' })

function describeRestore(added: DeviceDataCounts, skipped: number): string {
  const parts = ADDED_LABELS.filter(({ list }) => added[list] > 0).map(
    ({ list, singular, plural }) => `+${formatCount(added[list], singular, plural)}`,
  )
  const result =
    parts.length > 0
      ? `Backup restaurado: ${listFormat.format(parts)}.`
      : 'Backup lido. Tudo o que ele tem já estava neste aparelho.'
  if (skipped === 0) return result

  const skippedText = formatCount(
    skipped,
    'item com problema ficou de fora.',
    'itens com problema ficaram de fora.',
  )
  return `${result} ${skippedText}`
}

const errorMessage = (text: string): BackupMessage => ({ kind: 'error', text })

export async function restoreBackup(file: File): Promise<BackupMessage> {
  if (file.size > MAX_BACKUP_BYTES) {
    return errorMessage('Este arquivo é grande demais para ser um backup do Framefy.')
  }

  const text = await file.text().catch(() => null)
  if (text === null) return errorMessage('Não foi possível ler o arquivo. Tente de novo.')

  const backup = parseBackupFile(text)
  if (!backup.ok) return errorMessage(backup.error)

  try {
    const added = restoreToDevice(backup.data)
    return { kind: 'success', text: describeRestore(added, backup.skipped) }
  } catch {
    return errorMessage(
      'O navegador não conseguiu guardar o backup, talvez por falta de espaço. Nada foi alterado.',
    )
  }
}
