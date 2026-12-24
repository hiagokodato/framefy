import { useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'

const EDGE_TOLERANCE = 4

type MovieRowProps = {
  title: string
  children: ReactNode
  ordered?: boolean
}

export function MovieRow({ title, children, ordered = false }: MovieRowProps) {
  const prefersReducedMotion = useReducedMotion()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [canGo, setCanGo] = useState({ back: false, forward: false })
  const List = ordered ? 'ol' : 'ul'

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return

    const update = () => {
      const end = scroller.scrollWidth - scroller.clientWidth
      const back = scroller.scrollLeft > EDGE_TOLERANCE
      const forward = scroller.scrollLeft < end - EDGE_TOLERANCE
      setCanGo((current) =>
        current.back === back && current.forward === forward ? current : { back, forward },
      )
    }

    const observer = new ResizeObserver(update)
    observer.observe(scroller)
    if (scroller.firstElementChild) observer.observe(scroller.firstElementChild)
    scroller.addEventListener('scroll', update, { passive: true })

    return () => {
      observer.disconnect()
      scroller.removeEventListener('scroll', update)
    }
  }, [])

  const move = (direction: 1 | -1) => {
    const scroller = scrollerRef.current
    scroller?.scrollBy({
      left: direction * scroller.clientWidth * 0.75,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <section>
      <div className="container-page flex min-h-10 items-end justify-between gap-4">
        <h2 className="display text-3xl lg:text-4xl">{title}</h2>
        {canGo.back || canGo.forward ? (
          <div className="hidden gap-1 hoverable:flex">
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Anteriores: ${title}`}
              disabled={!canGo.back}
              onClick={() => move(-1)}
            >
              <ChevronLeft className="size-6" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Próximos: ${title}`}
              disabled={!canGo.forward}
              onClick={() => move(1)}
            >
              <ChevronRight className="size-6" />
            </Button>
          </div>
        ) : null}
      </div>

      <div
        ref={scrollerRef}
        className="bleed-scroller no-scrollbar mt-1 snap-x overflow-x-auto [&_li]:snap-start"
      >
        <List className="bleed-page flex w-max gap-4 py-4 lg:gap-5">{children}</List>
      </div>
    </section>
  )
}
