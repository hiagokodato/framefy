import { Check } from 'lucide-react'

import { useMyProvidersStore } from '@/stores/myProvidersStore'
import type { WatchOptions, WatchProvider } from '@/types/tmdb/provider'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

type WhereToWatchProps = {
  options: WatchOptions | undefined
}

function uniqueProviders(...lists: (WatchProvider[] | undefined)[]): WatchProvider[] {
  const byId = new Map<number, WatchProvider>()
  for (const provider of lists.flatMap((list) => list ?? [])) {
    if (!byId.has(provider.provider_id)) byId.set(provider.provider_id, provider)
  }
  return [...byId.values()]
}

export function WhereToWatch({ options }: WhereToWatchProps) {
  const myIds = useMyProvidersStore((state) => state.ids)

  const groups = [
    { label: 'Streaming', providers: uniqueProviders(options?.flatrate), highlight: true },
    { label: 'Grátis', providers: uniqueProviders(options?.free, options?.ads), highlight: true },
    {
      label: 'Alugar ou comprar',
      providers: uniqueProviders(options?.rent, options?.buy),
      highlight: false,
    },
  ].filter((group) => group.providers.length > 0)

  return (
    <section>
      <h2 className="display text-3xl lg:text-4xl">Onde assistir</h2>

      {groups.length === 0 ? (
        <p className="mt-4 text-muted">Nenhuma opção encontrada no Brasil no momento.</p>
      ) : (
        <div className="mt-5 space-y-6">
          {groups.map((group) => (
            <div key={group.label}>
              <h3 className="text-sm font-medium text-muted">{group.label}</h3>
              <ul className="mt-2.5 flex flex-wrap gap-x-6 gap-y-3">
                {group.providers.map((provider) => {
                  const logo = getTmdbImageUrl(provider.logo_path, 'w92')
                  const isMine = group.highlight && myIds.includes(provider.provider_id)

                  return (
                    <li key={provider.provider_id} className="flex items-center gap-3">
                      {logo ? (
                        <img src={logo} alt="" className="size-11 rounded-lg" loading="lazy" />
                      ) : null}
                      <span className="font-medium leading-snug">
                        {provider.provider_name}
                        {isMine ? (
                          <span className="flex items-center gap-1 text-sm font-semibold text-accent">
                            <Check className="size-3.5" strokeWidth={3} />
                            Você assina
                          </span>
                        ) : null}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      )}

      <p className="mt-6 text-sm text-muted">
        {options?.link ? (
          <a
            href={options.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-1 block w-fit rounded font-medium text-fg underline underline-offset-4 hover:text-accent"
          >
            Ver links para assistir
          </a>
        ) : null}
        Dados de disponibilidade:{' '}
        <a
          href="https://www.justwatch.com/br"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded underline underline-offset-4 hover:text-fg"
        >
          JustWatch
        </a>
      </p>
    </section>
  )
}
