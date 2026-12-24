import { cn } from '@/lib/utils'
import type { Genre } from '@/types/tmdb/genre'

type GenreChipsProps = {
  genres: Genre[]
  selectedIds: number[]
  onToggle: (genreId: number) => void
  isLoading: boolean
}

export function GenreChips({ genres, selectedIds, onToggle, isLoading }: GenreChipsProps) {
  return (
    <div className="no-scrollbar -mx-[--gutter] flex gap-2 overflow-x-auto px-[--gutter] py-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
      {isLoading
        ? Array.from({ length: 10 }, (_, index) => (
            <div key={index} className="h-9 w-24 shrink-0 animate-pulse rounded-full bg-card" />
          ))
        : genres.map((genre) => {
            const isSelected = selectedIds.includes(genre.id)

            return (
              <button
                key={genre.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onToggle(genre.id)}
                className={cn(
                  'h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition-colors',
                  isSelected
                    ? 'border-primary bg-primary text-white hover:bg-primary/85'
                    : 'border-border text-fg/85 hover:border-muted hover:text-fg',
                )}
              >
                {genre.name}
              </button>
            )
          })}
    </div>
  )
}
