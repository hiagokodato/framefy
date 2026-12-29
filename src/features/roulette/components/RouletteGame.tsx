import { useQueryClient } from '@tanstack/react-query'
import { animate, useMotionValue, useReducedMotion } from 'framer-motion'
import { Dices } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { movieKeys } from '@/features/movies/queryKeys'
import {
  buildIdleReel,
  buildSpinReel,
  getReelOffset,
  pickRandomMovie,
  REEL_SIDE_COUNT,
  REEL_VISIBLE_COUNT,
  type ReelItem,
} from '@/features/roulette/lib/reel'
import { cn } from '@/lib/utils'
import { fetchMovieDetails } from '@/services/tmdb'
import { useRouletteStore } from '@/stores/rouletteStore'
import type { SavedMovie } from '@/types/saved-movie'
import { formatCount } from '@/utils/movie'

import { RouletteReel } from './RouletteReel'
import { RouletteResult } from './RouletteResult'

type RouletteGameProps = {
  movies: SavedMovie[]
  fallback: ReactNode
}

export function RouletteGame({ movies, fallback }: RouletteGameProps) {
  const queryClient = useQueryClient()
  const prefersReducedMotion = useReducedMotion()
  const { winner, setWinner } = useRouletteStore()
  const [reel, setReel] = useState<ReelItem[] | null>(null)
  const [isSpinning, setIsSpinning] = useState(false)
  const x = useMotionValue(getReelOffset(REEL_SIDE_COUNT))
  const animationRef = useRef<{ stop: () => void } | null>(null)
  const reelRef = useRef<HTMLElement>(null)
  const resultRef = useRef<HTMLElement>(null)

  useEffect(() => () => animationRef.current?.stop(), [])

  const center = winner ?? movies.at(0)
  const items = reel ?? (center ? buildIdleReel(movies, center) : [])

  const scrollTo = (element: HTMLElement | null) => {
    element?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    })
  }

  const showResult = (movie: SavedMovie) => {
    setIsSpinning(false)
    setWinner(movie)
    requestAnimationFrame(() => scrollTo(resultRef.current))
  }

  const spin = () => {
    if (isSpinning) return

    const next = pickRandomMovie(movies, winner)
    void queryClient.prefetchQuery({
      queryKey: movieKeys.details(next.id),
      queryFn: () => fetchMovieDetails(next.id),
    })
    x.set(getReelOffset(REEL_SIDE_COUNT))

    if (prefersReducedMotion || movies.length === 1) {
      setReel(buildIdleReel(movies, next))
      showResult(next)
      return
    }

    const spinReel = buildSpinReel(items.slice(-REEL_VISIBLE_COUNT), movies, next)
    setReel(spinReel)
    setIsSpinning(true)
    scrollTo(reelRef.current)
    animationRef.current = animate(x, getReelOffset(spinReel.length - 1 - REEL_SIDE_COUNT), {
      duration: 4.5,
      ease: (progress) => 1 - (1 - progress) ** 2.4,
      onComplete: () => showResult(next),
    })
  }

  return (
    <>
      {movies.length > 0 ? (
        <section
          ref={reelRef}
          aria-label="Roleta"
          className="dark curtain flex-1 scroll-mt-16 pb-10 text-fg"
        >
          <RouletteReel items={items} x={x} />
          <div className="mt-3 flex flex-col items-center gap-3">
            <Button
              size="lg"
              variant="inverted"
              aria-disabled={isSpinning}
              onClick={spin}
              className="min-w-56 aria-disabled:pointer-events-none aria-disabled:opacity-60"
            >
              <Dices className="size-5" />
              {isSpinning ? 'Sorteando…' : winner ? 'Sortear de novo' : 'Sortear'}
            </Button>
            <p className="text-sm text-fg/85">
              {formatCount(movies.length, 'filme', 'filmes')} na roleta
            </p>
          </div>
          <p role="status" className="sr-only">
            {!isSpinning && winner ? `Filme sorteado: ${winner.title}` : ''}
          </p>
        </section>
      ) : (
        fallback
      )}

      <div className={cn('transition-opacity', isSpinning && 'opacity-40')}>
        {winner ? <RouletteResult key={winner.id} ref={resultRef} movie={winner} /> : null}
      </div>
    </>
  )
}
