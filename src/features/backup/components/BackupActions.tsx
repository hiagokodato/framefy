import { Download, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'

import { Button } from '@/components/ui/button'
import {
  createBackupFile,
  getBackupFileName,
  MAX_BACKUP_BYTES,
  parseBackupFile,
  type DeviceDataCounts,
} from '@/features/backup/lib/backupFormat'
import {
  readDeviceData,
  restoreToDevice,
  useDeviceDataCounts,
} from '@/features/backup/lib/deviceData'
import { downloadJson } from '@/features/backup/lib/downloadJson'
import { getToday } from '@/utils/date'
import { formatCount } from '@/utils/movie'

type Message = { kind: 'success' | 'error'; text: string }

const listFormat = new Intl.ListFormat('pt-BR', { style: 'long', type: 'conjunction' })

function describeRestore(added: DeviceDataCounts, skipped: number): string {
  const parts: string[] = []
  if (added.favorites) parts.push(`+${formatCount(added.favorites, 'favorito', 'favoritos')}`)
  if (added.watchlist) {
    parts.push(`+${formatCount(added.watchlist, 'filme na Minha lista', 'filmes na Minha lista')}`)
  }
  if (added.diary)
    parts.push(`+${formatCount(added.diary, 'sessão no diário', 'sessões no diário')}`)
  if (added.providers) parts.push(`+${formatCount(added.providers, 'streaming', 'streamings')}`)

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

export function BackupActions({ className }: { className?: string }) {
  const counts = useDeviceDataCounts()
  const isEmpty = Object.values(counts).every((count) => count === 0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<Message | null>(null)

  const handleDownload = () => {
    const fileName = getBackupFileName(getToday())
    downloadJson(fileName, createBackupFile(readDeviceData(), new Date()))
    setMessage({
      kind: 'success',
      text: `Arquivo ${fileName} baixado. Guarde-o em um lugar seguro, como a nuvem ou o seu e-mail.`,
    })
  }

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file) return

    if (file.size > MAX_BACKUP_BYTES) {
      setMessage({
        kind: 'error',
        text: 'Este arquivo é grande demais para ser um backup do Framefy.',
      })
      return
    }

    let text: string
    try {
      text = await file.text()
    } catch {
      setMessage({ kind: 'error', text: 'Não foi possível ler o arquivo. Tente de novo.' })
      return
    }

    const parsed = parseBackupFile(text)
    if (!parsed.ok) {
      setMessage({ kind: 'error', text: parsed.error })
      return
    }

    const added = restoreToDevice(parsed.data)
    setMessage({ kind: 'success', text: describeRestore(added, parsed.skipped) })
  }

  return (
    <div className={className}>
      <div className="grid gap-4 md:grid-cols-2">
        <article className="flex flex-col items-start rounded-lg bg-card p-5 sm:p-6">
          <h3 className="display text-2xl">Fazer backup</h3>
          <p className="mt-2 text-pretty text-muted">
            Baixe um arquivo com tudo isso para guardar ou levar para outro aparelho.
          </p>
          <Button variant="primary" className="mt-5" disabled={isEmpty} onClick={handleDownload}>
            <Download className="size-4" />
            Baixar backup
          </Button>
          {isEmpty ? (
            <p className="mt-2 text-sm text-muted">Ainda não há nada salvo para guardar.</p>
          ) : null}
        </article>

        <article className="flex flex-col items-start rounded-lg bg-card p-5 sm:p-6">
          <h3 className="display text-2xl">Restaurar backup</h3>
          <p className="mt-2 text-pretty text-muted">
            Escolha um arquivo de backup do Framefy. O que estiver nele se soma ao que já está aqui,
            e nada é apagado.
          </p>
          <Button className="mt-5" onClick={() => fileInputRef.current?.click()}>
            <Upload className="size-4" />
            Escolher arquivo
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            tabIndex={-1}
            aria-hidden="true"
            className="hidden"
            onChange={(event) => void handleFile(event)}
          />
        </article>
      </div>

      <div role="status">
        {message?.kind === 'success' ? (
          <p className="mt-4 text-pretty font-medium">{message.text}</p>
        ) : null}
      </div>
      {message?.kind === 'error' ? (
        <p role="alert" className="mt-4 text-pretty font-medium text-accent">
          {message.text}
        </p>
      ) : null}
    </div>
  )
}
