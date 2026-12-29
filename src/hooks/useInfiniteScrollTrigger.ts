import { useEffect, type RefObject } from 'react'

const ROOT_MARGIN = '240px'

type UseInfiniteScrollTriggerOptions = {
  targetRef: RefObject<HTMLElement | null>
  enabled: boolean
  onLoadMore: () => void
}

export function useInfiniteScrollTrigger({
  targetRef,
  enabled,
  onLoadMore,
}: UseInfiniteScrollTriggerOptions) {
  useEffect(() => {
    const target = targetRef.current
    if (!target || !enabled) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)?.isIntersecting) onLoadMore()
      },
      { rootMargin: ROOT_MARGIN },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [targetRef, enabled, onLoadMore])
}
