import { cn } from '@/lib/utils'
import { useMyProvidersStore } from '@/stores/myProvidersStore'

type OnlyMineToggleProps = {
  checked: boolean
  onChange: (checked: boolean) => void
}

export function OnlyMineToggle({ checked, onChange }: OnlyMineToggleProps) {
  const hasProviders = useMyProvidersStore((state) => state.ids.length > 0)

  return (
    <label
      className={cn(
        'flex w-fit items-center gap-3 text-[15px] font-medium',
        hasProviders ? 'cursor-pointer' : 'text-fg/60',
      )}
    >
      <input
        type="checkbox"
        checked={checked && hasProviders}
        disabled={!hasProviders}
        onChange={(event) => onChange(event.target.checked)}
        className="relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-fg/25 transition-colors before:absolute before:left-1 before:top-1 before:size-4 before:rounded-full before:bg-white before:transition-transform checked:bg-fg checked:before:translate-x-4 checked:before:bg-bg disabled:cursor-not-allowed disabled:opacity-60"
      />
      Só o que eu assino
    </label>
  )
}
