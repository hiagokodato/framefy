import { Search } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { Input } from '@/components/ui/input'
import { SEARCH_DELAY_MS } from '@/features/search/lib/searchSettings'

type SearchFieldProps = {
  initialQuery: string
  onSearch: (query: string) => void
}

export function SearchField({ initialQuery, onSearch }: SearchFieldProps) {
  const [text, setText] = useState(initialQuery)
  const timerRef = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const handleChange = (value: string) => {
    setText(value)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => onSearch(value.trim()), SEARCH_DELAY_MS)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    window.clearTimeout(timerRef.current)
    onSearch(text.trim())
  }

  return (
    <form role="search" className="relative" onSubmit={handleSubmit}>
      <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
      <Input
        type="search"
        value={text}
        autoFocus={!initialQuery}
        aria-label="Buscar filmes"
        placeholder="Nome do filme"
        className="h-14 pl-12 text-lg"
        onChange={(event) => handleChange(event.target.value)}
      />
    </form>
  )
}
