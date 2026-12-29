import { AnimatePresence, motion } from 'framer-motion'
import { Loader2, Search } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import { Input } from '@/components/ui/input'
import { SuggestionList } from '@/features/search/components/SuggestionList'
import { SuggestionSkeletons } from '@/features/search/components/SuggestionSkeletons'
import { MIN_QUERY_LENGTH, SEARCH_DELAY_MS } from '@/features/search/lib/searchSettings'
import { useDebounce } from '@/hooks/useDebounce'
import { useSearchMovies } from '@/hooks/useSearchMovies'
import { cn } from '@/lib/utils'
import { toTmdbApiError } from '@/services/tmdb'
import type { Movie } from '@/types/tmdb/movie'

const MAX_SUGGESTIONS = 6
const NO_OPTION = -1

export function SearchAutocomplete({ className }: { className?: string }) {
  const listId = useId()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(NO_OPTION)

  const query = text.trim()
  const isTooShort = query.length < MIN_QUERY_LENGTH
  const debouncedQuery = useDebounce(query, SEARCH_DELAY_MS)
  const { data, error, isFetching } = useSearchMovies(debouncedQuery, isFocused)

  const movies = isTooShort ? [] : (data?.results.slice(0, MAX_SUGGESTIONS) ?? [])
  const optionCount = movies.length > 0 ? movies.length + 1 : 0
  const activeIndex = highlightedIndex < optionCount ? highlightedIndex : NO_OPTION
  const isExpanded = isFocused && query.length > 0

  const leaveTo = (path: string) => {
    inputRef.current?.blur()
    navigate(path)
  }

  const goToMovie = (movie: Movie) => {
    setText(movie.title)
    leaveTo(`/movie/${movie.id}`)
  }

  const goToResults = () => {
    if (!isTooShort) leaveTo(`/search?q=${encodeURIComponent(query)}`)
  }

  const highlight = (index: number) => {
    setHighlightedIndex(index)
    document.getElementById(`${listId}-${index}`)?.scrollIntoView({ block: 'nearest' })
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (optionCount > 0) highlight((activeIndex + 1) % optionCount)
        break
      case 'ArrowUp':
        event.preventDefault()
        if (optionCount > 0) highlight((activeIndex > 0 ? activeIndex : optionCount) - 1)
        break
      case 'Enter':
        if (movies[activeIndex]) goToMovie(movies[activeIndex])
        else goToResults()
        break
      case 'Escape':
        inputRef.current?.blur()
        break
    }
  }

  const getMessage = () => {
    if (isTooShort) return `Digite pelo menos ${MIN_QUERY_LENGTH} letras.`
    if (data) return movies.length === 0 ? 'Nenhum filme encontrado.' : null
    return error ? toTmdbApiError(error).message : null
  }
  const message = getMessage()

  return (
    <div className={cn('relative w-full', className)}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <Input
          ref={inputRef}
          value={text}
          role="combobox"
          aria-expanded={isExpanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          placeholder="Buscar filmes"
          aria-label="Buscar filmes"
          className="pl-9 pr-9 text-[15px]"
          onChange={(event) => {
            setText(event.target.value)
            setHighlightedIndex(NO_OPTION)
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false)
            setHighlightedIndex(NO_OPTION)
          }}
          onKeyDown={handleKeyDown}
        />
        {isFetching ? (
          <Loader2 className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted" />
        ) : null}
      </div>

      <AnimatePresence>
        {isExpanded ? (
          <motion.div
            onMouseDown={(event) => event.preventDefault()}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-96 overflow-hidden rounded-md border border-border bg-bg shadow-xl shadow-black/30"
          >
            {message ? <p className="px-4 py-3 text-[15px] text-muted">{message}</p> : null}
            {!message && !data ? <SuggestionSkeletons /> : null}
            {movies.length > 0 ? (
              <SuggestionList
                id={listId}
                movies={movies}
                activeIndex={activeIndex}
                onHighlight={setHighlightedIndex}
                onSelect={goToMovie}
                onSeeAll={goToResults}
              />
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
