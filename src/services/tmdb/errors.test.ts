import { AxiosError, AxiosHeaders } from 'axios'
import { describe, expect, it } from 'vitest'

import { isNotFoundError, TmdbApiError, toTmdbApiError } from '@/services/tmdb/errors'

function requestError(status?: number, data: unknown = {}) {
  const config = { headers: new AxiosHeaders() }
  const response =
    status === undefined ? undefined : { status, statusText: '', data, headers: {}, config }
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, null, response)
}

describe('isNotFoundError', () => {
  it('tells a missing movie from every other problem', () => {
    expect(isNotFoundError(toTmdbApiError(requestError(404)))).toBe(true)
    expect(isNotFoundError(toTmdbApiError(requestError(500)))).toBe(false)
    expect(isNotFoundError(toTmdbApiError(requestError()))).toBe(false)
    expect(isNotFoundError(new Error('404'))).toBe(false)
  })
})

describe('toTmdbApiError', () => {
  it.each([
    [401, 'O TMDB recusou a chave de acesso do site.'],
    [403, 'O TMDB recusou o pedido. Tente de novo em alguns minutos.'],
    [404, 'Este conteúdo não foi encontrado no TMDB.'],
    [429, 'Foram muitos pedidos ao TMDB em pouco tempo. Espere um minuto e tente de novo.'],
    [500, 'O serviço de filmes está fora do ar. Tente de novo em alguns minutos.'],
    [503, 'O serviço de filmes está fora do ar. Tente de novo em alguns minutos.'],
  ])('explains an HTTP %i answer', (status, message) => {
    const error = toTmdbApiError(requestError(status))

    expect(error).toBeInstanceOf(TmdbApiError)
    expect(error.message).toBe(message)
    expect(error.status).toBe(status)
  })

  it('never shows the message the server sent, which is in English', () => {
    const error = toTmdbApiError(requestError(400, { status_message: 'Invalid page' }))

    expect(error.message).toBe('O TMDB recusou o pedido. Tente de novo em alguns minutos.')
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

  it.each([new Error('x is not a function'), 'falhou'])(
    'hides what went wrong in the code, keeping it as the cause: %s',
    (original) => {
      const error = toTmdbApiError(original)

      expect(error.message).toBe('Algo inesperado aconteceu ao buscar os filmes.')
      expect(error.cause).toBe(original)
    },
  )
})
