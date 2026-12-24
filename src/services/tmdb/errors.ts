import axios from 'axios'

export class TmdbApiError extends Error {
  readonly status?: number
  readonly code?: string

  constructor(message: string, options?: { status?: number; code?: string; cause?: unknown }) {
    super(message)
    this.name = 'TmdbApiError'
    this.status = options?.status
    this.code = options?.code
    if (options?.cause) {
      this.cause = options.cause
    }
  }
}

export function toTmdbApiError(error: unknown): TmdbApiError {
  if (error instanceof TmdbApiError) return error

  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    const apiMessage =
      typeof error.response?.data === 'object' &&
      error.response?.data !== null &&
      'status_message' in error.response.data
        ? String((error.response.data as { status_message: string }).status_message)
        : undefined

    if (status === 401) {
      return new TmdbApiError('O TMDB recusou a chave de acesso do site.', {
        status,
        cause: error,
      })
    }

    if (status === 404) {
      return new TmdbApiError('Este conteúdo não foi encontrado no TMDB.', { status, cause: error })
    }

    if (status && status >= 500) {
      return new TmdbApiError(
        'O serviço de filmes está fora do ar. Tente de novo em alguns minutos.',
        {
          status,
          cause: error,
        },
      )
    }

    return new TmdbApiError(apiMessage || 'Verifique sua conexão com a internet e tente de novo.', {
      status,
      cause: error,
    })
  }

  if (error instanceof Error) {
    return new TmdbApiError(error.message, { cause: error })
  }

  return new TmdbApiError('Algo inesperado aconteceu ao buscar os filmes.')
}
