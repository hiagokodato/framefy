import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

import { DiaryTicket } from '@/features/diary/components/DiaryTicket'
import { useMovieDiary } from '@/hooks/useMovieDiary'
import { cn } from '@/lib/utils'

type MovieDiaryProps = {
  movieId: number
  className?: string
}

export function MovieDiary({ movieId, className }: MovieDiaryProps) {
  const entries = useMovieDiary(movieId)
  const prefersReducedMotion = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const previousCountRef = useRef(entries.length)

  useEffect(() => {
    if (entries.length > previousCountRef.current) {
      sectionRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      })
    }
    previousCountRef.current = entries.length
  }, [entries.length, prefersReducedMotion])

  if (entries.length === 0) return null

  return (
    <section ref={sectionRef} className={cn('scroll-mb-8 scroll-mt-20', className)}>
      <h2 className="display text-3xl lg:text-4xl">No seu diário</h2>
      <ul className="mt-5 max-w-3xl space-y-4">
        {entries.map((entry) => (
          <li key={entry.id}>
            <DiaryTicket entry={entry} />
          </li>
        ))}
      </ul>
    </section>
  )
}
