import { ArrowLeft } from 'lucide-react'

import { lacksSystemBackButton } from '@/features/pwa/lib/platform'
import { useGoBack } from '@/hooks/useGoBack'

export function BackButton() {
  const goBack = useGoBack()
  if (lacksSystemBackButton()) return null

  return (
    <button
      type="button"
      onClick={goBack}
      className="inline-flex h-10 items-center gap-2 self-start rounded-md bg-bg/70 px-3.5 text-[15px] font-semibold backdrop-blur-sm transition-colors hover:bg-bg"
    >
      <ArrowLeft className="size-4" />
      Voltar
    </button>
  )
}
