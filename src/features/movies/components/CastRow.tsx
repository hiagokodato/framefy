import { User } from 'lucide-react'

import { MovieRow } from '@/features/movies/components/MovieRow'
import type { CastMember } from '@/types/tmdb/credits'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

export function CastRow({ cast }: { cast: CastMember[] }) {
  return (
    <MovieRow title="Elenco">
      {cast.map((person) => {
        const profile = getTmdbImageUrl(person.profile_path, 'w185')

        return (
          <li key={person.id} className="w-28 sm:w-36">
            <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-md bg-card">
              {profile ? (
                <img src={profile} alt="" loading="lazy" className="size-full object-cover" />
              ) : (
                <User aria-hidden="true" className="size-8 text-muted" />
              )}
            </div>
            <p className="mt-3 text-[15px] font-semibold leading-snug">{person.name}</p>
            <p className="mt-0.5 text-sm leading-snug text-muted">{person.character}</p>
          </li>
        )
      })}
    </MovieRow>
  )
}
