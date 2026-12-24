import type { LucideIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type SaveButtonProps = {
  icon: LucideIcon
  active: boolean
  label: string
  actionLabel: string
  showLabel: boolean
  onToggle: () => void
}

export function SaveButton({
  icon: Icon,
  active,
  label,
  actionLabel,
  showLabel,
  onToggle,
}: SaveButtonProps) {
  if (showLabel) {
    return (
      <Button size="lg" aria-pressed={active} onClick={onToggle}>
        <Icon className={cn('size-5', active && 'fill-accent text-accent')} />
        {label}
      </Button>
    )
  }

  return (
    <button
      type="button"
      aria-label={actionLabel}
      aria-pressed={active}
      onClick={onToggle}
      className="flex size-9 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black aria-pressed:bg-primary hoverable:opacity-0 hoverable:group-focus-within:opacity-100 hoverable:group-hover:opacity-100 hoverable:aria-pressed:opacity-100"
    >
      <Icon className={cn('size-4', active && 'fill-current')} />
    </button>
  )
}
