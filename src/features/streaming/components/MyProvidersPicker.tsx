import { Check } from 'lucide-react'
import { useState } from 'react'

import { InlineError } from '@/components/ui/inline-error'
import { useStreamingProviders } from '@/hooks/useStreamingProviders'
import { cn } from '@/lib/utils'
import { useMyProvidersStore } from '@/stores/myProvidersStore'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

import { OnlyMineToggle } from './OnlyMineToggle'

const INITIAL_COUNT = 10

type MyProvidersPickerProps = {
  onlyMine: boolean
  onOnlyMineChange: (value: boolean) => void
}

export function MyProvidersPicker({ onlyMine, onOnlyMineChange }: MyProvidersPickerProps) {
  const { data: providers = [], isLoading, isError, refetch } = useStreamingProviders()
  const { ids, toggle } = useMyProvidersStore()
  const [showAll, setShowAll] = useState(false)

  const selectedNames = providers
    .filter((provider) => ids.includes(provider.provider_id))
    .map((provider) => provider.provider_name)

  const visible = showAll
    ? providers
    : providers.filter((item, index) => index < INITIAL_COUNT || ids.includes(item.provider_id))

  return (
    <section aria-labelledby="my-providers-title">
      <h2 id="my-providers-title" className="text-sm font-medium text-muted">
        Meus streamings
      </h2>
      {isError ? (
        <InlineError
          message="A lista de streamings não carregou."
          onRetry={() => void refetch()}
          className="mt-1 text-[15px]"
        />
      ) : (
        <p className="mt-1 text-pretty text-[15px]">
          {selectedNames.join(', ') || 'Marque os que você assina.'}
        </p>
      )}

      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-2.5">
        {isLoading
          ? Array.from({ length: INITIAL_COUNT }, (_, index) => (
              <div key={index} className="aspect-square animate-pulse rounded-lg bg-card" />
            ))
          : visible.map((provider) => {
              const isSelected = ids.includes(provider.provider_id)
              const logo = getTmdbImageUrl(provider.logo_path, 'w92')

              return (
                <button
                  key={provider.provider_id}
                  type="button"
                  title={provider.provider_name}
                  aria-label={provider.provider_name}
                  aria-pressed={isSelected}
                  onClick={() => toggle(provider.provider_id)}
                  className={cn(
                    'relative aspect-square rounded-lg bg-card transition-opacity',
                    isSelected
                      ? 'ring-2 ring-frame ring-offset-2 ring-offset-bg'
                      : 'opacity-65 hover:opacity-100',
                  )}
                >
                  {logo ? (
                    <img src={logo} alt="" className="size-full rounded-lg" />
                  ) : (
                    <span className="text-lg font-bold">{provider.provider_name.charAt(0)}</span>
                  )}
                  {isSelected ? (
                    <span className="absolute -right-1.5 -top-1.5 rounded-full bg-frame p-0.5 text-bg">
                      <Check className="size-3" strokeWidth={3.5} />
                    </span>
                  ) : null}
                </button>
              )
            })}
      </div>

      {providers.length > INITIAL_COUNT ? (
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          className="mt-3 rounded text-sm font-medium text-muted underline underline-offset-4 hover:text-fg"
        >
          {showAll ? 'Mostrar menos' : 'Mostrar todos'}
        </button>
      ) : null}

      <div className="mt-5">
        <OnlyMineToggle checked={onlyMine} onChange={onOnlyMineChange} />
      </div>
    </section>
  )
}
