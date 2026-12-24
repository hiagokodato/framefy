import { Link } from 'react-router-dom'

import { MOODS, type MoodId } from '@/features/mood/lib/moods'
import { cn } from '@/lib/utils'

type MoodBandProps = {
  heading?: 'h1' | 'h2'
  selectedId?: MoodId
}

export function MoodBand({ heading: Heading = 'h2', selectedId }: MoodBandProps) {
  return (
    <section className="dark curtain curtain-top text-fg">
      <div className="container-page py-12 lg:py-16">
        <Heading className="display text-4xl sm:text-5xl lg:text-6xl">Como você está hoje?</Heading>
        <p className="mt-3 text-fg/85">Escolha um humor e veja os filmes que combinam com ele.</p>

        <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 lg:mt-10 lg:grid-cols-6">
          {MOODS.map(({ id, label, description, icon: Icon }) => (
            <li key={id}>
              <Link
                to={`/mood?mood=${id}`}
                preventScrollReset={selectedId !== undefined}
                aria-current={id === selectedId ? 'true' : undefined}
                className={cn(
                  'frame block h-full rounded-md p-3 outline-none [--frame-gap:0px]',
                  id === selectedId && 'frame-on',
                )}
              >
                <Icon aria-hidden="true" className="size-7" strokeWidth={1.75} />
                <span className="display mt-4 block text-[1.75rem]">{label}</span>
                <span className="mt-1.5 block text-pretty text-sm leading-snug text-fg/80">
                  {description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
