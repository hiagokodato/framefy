import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { useMemo, useRef, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { InlineError } from '@/components/ui/inline-error'
import { LoadError } from '@/components/ui/load-error'
import { MovieCard } from '@/features/movies/components/MovieCard'
import { MovieCardSkeleton } from '@/features/movies/components/MovieCardSkeleton'
import { useInfiniteScrollTrigger } from '@/hooks/useInfiniteScrollTrigger'
import type { PaginatedResponse } from '@/types/tmdb/common'
import type { Movie } from '@/types/tmdb/movie'
import { formatCount } from '@/utils/movie'

type MoviesInfiniteGridProps = {
  query: UseInfiniteQueryResult<InfiniteData<PaginatedResponse<Movie>>>
  emptyState: ReactNode
  formatTotal?: (total: number) => string
}

function Skeletons({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => <MovieCardSkeleton key={index} />)
}

export function MoviesInfiniteGrid({
  query,
  emptyState,
  formatTotal = (total) => formatCount(total, 'filme', 'filmes'),
}: MoviesInfiniteGridProps) {
  const { data, isLoading, isError, error, refetch } = query
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = query
  const loadMoreRef = useRef<HTMLDivElement>(null)
  const movies = useMemo(() => {
    const results = data?.pages.flatMap((page) => page.results) ?? []
    return [...new Map(results.map((movie) => [movie.id, movie])).values()]
  }, [data])

  useInfiniteScrollTrigger({
    targetRef: loadMoreRef,
    enabled: hasNextPage && !isFetchingNextPage && !isFetchNextPageError,
    onLoadMore: fetchNextPage,
  })

  if (isLoading) {
    return (
      <div className="poster-grid pt-9">
        <Skeletons count={12} />
      </div>
    )
  }

  if (isError && movies.length === 0) {
    return (
      <LoadError
        title="Os filmes não carregaram"
        error={error}
        onRetry={() => void refetch()}
        className="py-6"
      />
    )
  }

  if (movies.length === 0 && !hasNextPage) return emptyState

  const hasNextPageFailed = isFetchNextPageError && !isFetchingNextPage

  return (
    <div>
      <p className="mb-4 text-sm text-muted">{formatTotal(data?.pages[0].total_results ?? 0)}</p>

      <div className="poster-grid">
        {movies.map((movie, index) => (
          <MovieCard key={movie.id} movie={movie} priority={index < 6} />
        ))}
        {isFetchingNextPage ? <Skeletons count={6} /> : null}
      </div>

      <div ref={loadMoreRef} className="flex justify-center pt-12 [overflow-anchor:none]">
        {hasNextPageFailed ? (
          <InlineError
            message="Os próximos filmes não carregaram."
            onRetry={() => void fetchNextPage()}
          />
        ) : null}
        {hasNextPage && !hasNextPageFailed ? (
          <Button disabled={isFetchingNextPage} onClick={() => void fetchNextPage()}>
            {isFetchingNextPage ? <Loader2 className="size-4 animate-spin" /> : null}
            {isFetchingNextPage ? 'Carregando…' : 'Carregar mais filmes'}
          </Button>
        ) : null}
      </div>
    </div>
  )
}
