import { useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom'

import { SearchField } from '@/features/search/components/SearchField'
import { SearchResults } from '@/features/search/components/SearchResults'
import { SearchSuggestions } from '@/features/search/components/SearchSuggestions'
import { MIN_QUERY_LENGTH } from '@/features/search/lib/searchSettings'
import { usePageTitle } from '@/hooks/usePageTitle'

export function SearchPage() {
  const [params, setSearchParams] = useSearchParams()
  const { key, pathname } = useLocation()
  const navigationType = useNavigationType()
  const [fieldKey, setFieldKey] = useState(key)
  const urlQuery = (params.get('q') || '').trim()
  const canSearch = urlQuery.length >= MIN_QUERY_LENGTH
  usePageTitle(canSearch ? `Busca: ${urlQuery}` : 'Buscar')

  if (navigationType !== 'REPLACE' && key !== fieldKey) setFieldKey(key)

  const handleSearch = (query: string) => {
    const hasLeftPage = window.location.pathname !== pathname
    if (hasLeftPage) return

    setSearchParams(query ? { q: query } : {}, { replace: true, preventScrollReset: true })
  }

  return (
    <div className="container-page pb-16 pt-6 lg:pt-10">
      <h1 className="display text-5xl lg:text-6xl">Buscar</h1>
      <div className="mt-5 max-w-3xl">
        <SearchField key={fieldKey} initialQuery={urlQuery} onSearch={handleSearch} />
        {canSearch ? null : (
          <p className="mt-3 text-sm text-muted">
            Digite pelo menos {MIN_QUERY_LENGTH} letras. Os resultados aparecem enquanto você
            digita.
          </p>
        )}
      </div>

      <div className="mt-10">
        {canSearch ? <SearchResults query={urlQuery} /> : <SearchSuggestions />}
      </div>
    </div>
  )
}
