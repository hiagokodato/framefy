import type { MovieCredits } from '@/types/tmdb/credits'

const MAX_CAST = 4
const MAX_CREW = 2

const CREW_ROLES = [
  { label: 'roteiro', jobs: ['Screenplay', 'Writer'] },
  { label: 'fotografia', jobs: ['Director of Photography'] },
  { label: 'montagem', jobs: ['Editor'] },
  { label: 'música', jobs: ['Original Music Composer'] },
  { label: 'direção', jobs: ['Director'] },
]

export function BillingBlock({ credits }: { credits: MovieCredits | undefined }) {
  const { cast = [], crew = [] } = credits ?? {}

  const roles = [
    { label: 'com', names: cast.slice(0, MAX_CAST).map((person) => person.name) },
    ...CREW_ROLES.map(({ label, jobs }) => {
      const names = crew.filter((person) => jobs.includes(person.job)).map((person) => person.name)
      return { label, names: [...new Set(names)].slice(0, MAX_CREW) }
    }),
  ]

  const entries = roles.flatMap(({ label, names }) =>
    names.map((name, index) => ({ name, label: index === 0 ? label : null })),
  )

  if (entries.length === 0) return null

  return (
    <p className="mx-auto max-w-5xl text-balance text-center text-[1.65rem] font-medium uppercase leading-[1.15] text-fg/85 [font-stretch:62%] sm:text-4xl sm:leading-[1.15]">
      {entries.map(({ name, label }, index) => (
        <span key={index} className="mx-[0.2em] inline-block">
          {label ? <span className="text-[0.55em] lowercase text-muted">{label} </span> : null}
          {name}{' '}
        </span>
      ))}
    </p>
  )
}
