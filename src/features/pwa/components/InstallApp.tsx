import { CircleCheck, Share, Smartphone } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useInstallPrompt } from '@/features/pwa/lib/installPrompt'
import { isAppleMobile, isRunningInstalled } from '@/features/pwa/lib/platform'
import { cn } from '@/lib/utils'

function InstallSteps() {
  if (isRunningInstalled()) {
    return (
      <>
        <p className="flex items-center gap-2 font-medium">
          <CircleCheck className="size-5 shrink-0 text-accent" />
          Você está usando o app instalado.
        </p>
        {isAppleMobile() ? (
          <p className="mt-2 text-pretty text-muted">
            No iPhone e no iPad, o app guarda os dados separado do Safari. Se você usava o Framefy
            no Safari, baixe um backup lá e restaure aqui.
          </p>
        ) : null}
      </>
    )
  }

  if (isAppleMobile()) {
    return (
      <>
        <ol className="list-inside list-decimal space-y-1.5 font-medium">
          <li>
            Toque em Compartilhar
            <Share aria-hidden="true" className="mx-1.5 inline size-4 align-[-2px]" />
            no Safari.
          </li>
          <li>Escolha “Adicionar à Tela de Início”.</li>
        </ol>
        <p className="mt-3 text-pretty text-muted">
          O app instalado guarda os dados separado do Safari. Antes de instalar, baixe um backup
          aqui e depois restaure no app.
        </p>
      </>
    )
  }

  return (
    <p className="text-pretty text-muted">
      Se o seu navegador oferecer, a opção fica no menu: “Instalar app” no Chrome e no Edge, ou
      Arquivo › Adicionar ao Dock no Safari do Mac.
    </p>
  )
}

export function InstallApp({ className }: { className?: string }) {
  const { canInstall, installed, install } = useInstallPrompt()

  return (
    <div className={cn('rounded-lg bg-card p-5 sm:p-6', className)}>
      <p className="max-w-2xl text-pretty">
        Instalado, o Framefy ganha um ícone e abre como um app, mesmo sem internet: o Diário e as
        suas listas continuam à mão.
      </p>
      <div className="mt-5">
        {installed ? (
          <p className="flex items-center gap-2 font-medium">
            <CircleCheck className="size-5 shrink-0 text-accent" />
            Pronto! Abra o Framefy pelo ícone na tela inicial ou na lista de apps.
          </p>
        ) : canInstall ? (
          <Button variant="primary" onClick={() => void install()}>
            <Smartphone className="size-4" />
            Instalar o Framefy
          </Button>
        ) : (
          <InstallSteps />
        )}
      </div>
    </div>
  )
}
