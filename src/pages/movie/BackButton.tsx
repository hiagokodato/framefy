import { ArrowLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

export function BackButton() {
  const navigate = useNavigate()
  const { key } = useLocation()

  return (
    <button
      type="button"
      onClick={() => (key === 'default' ? navigate('/') : navigate(-1))}
      className="inline-flex h-10 items-center gap-2 self-start rounded-md bg-bg/70 px-3.5 text-[15px] font-semibold backdrop-blur-sm transition-colors hover:bg-bg"
    >
      <ArrowLeft className="size-4" />
      Voltar
    </button>
  )
}
