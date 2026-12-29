import { Download, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'

import { Button } from '@/components/ui/button'
import { createBackupFile, getBackupFileName } from '@/features/backup/lib/backupFormat'
import { readDeviceData, useDeviceDataCounts } from '@/features/backup/lib/deviceData'
import { downloadJson } from '@/features/backup/lib/downloadJson'
import { restoreBackup, type BackupMessage } from '@/features/backup/lib/restoreBackup'
import { getToday } from '@/utils/date'

export function BackupActions({ className }: { className?: string }) {
  const counts = useDeviceDataCounts()
  const isEmpty = Object.values(counts).every((count) => count === 0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<BackupMessage | null>(null)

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
    if (file) setMessage(await restoreBackup(file))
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
