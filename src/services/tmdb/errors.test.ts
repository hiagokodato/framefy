import { AxiosError, AxiosHeaders } from 'axios'
import { describe, expect, it } from 'vitest'

import { TmdbApiError, toTmdbApiError } from '@/services/tmdb/errors'

// An axios error for a request that got this HTTP status back, or no answer at all.
function requestError(status?: number, data: unknown = {}) {
  const config = { headers: new AxiosHeaders() }
  const response =
    status === undefined ? undefined : { status, statusText: '', data, headers: {}, config }
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, null, response)
}

describe('toTmdbApiError', () => {
  it.each([
    [401, 'O TMDB recusou a chave de acesso do site.'],
    [404, 'Este conteúdo não foi encontrado no TMDB.'],
    [500, 'O serviço de filmes está fora do ar. Tente de novo em alguns minutos.'],
    [503, 'O serviço de filmes está fora do ar. Tente de novo em alguns minutos.'],
  ])('explains an HTTP %i answer', (status, message) => {
    const error = toTmdbApiError(requestError(status))

    expect(error).toBeInstanceOf(TmdbApiError)
    expect(error.message).toBe(message)
    expect(error.status).toBe(status)
  })

  it('shows the message the server sent for other answers', () => {
    const error = toTmdbApiError(requestError(403, { status_message: 'Caminho não permitido.' }))

    expect(error.message).toBe('Caminho não permitido.')
    expect(error.status).toBe(403)
  })

  it('asks to check the connection when the request got no answer', () => {
    const error = toTmdbApiError(requestError())

    expect(error.message).toBe('Verifique sua conexão com a internet e tente de novo.')
    expect(error.status).toBeUndefined()
  })

  it('keeps the original error as the cause', () => {
    const original = requestError(500)

    expect(toTmdbApiError(original).cause).toBe(original)
  })

  it('returns an error that is already a TmdbApiError as it is', () => {
    const error = new TmdbApiError('Já tratado', { status: 404 })

    expect(toTmdbApiError(error)).toBe(error)
  })

  it('keeps the message of other errors', () => {
    const original = new Error('Algo quebrou')
    const error = toTmdbApiError(original)

    expect(error.message).toBe('Algo quebrou')
    expect(error.cause).toBe(original)
  })

  it('has a message for things thrown that are not errors', () => {
    expect(toTmdbApiError('falhou').message).toBe('Algo inesperado aconteceu ao buscar os filmes.')
  })
})
