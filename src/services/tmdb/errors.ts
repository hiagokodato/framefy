import axios from 'axios'

const STATUS_MESSAGES: Record<number, string> = {
  401: 'O TMDB recusou a chave de acesso do site.',
  404: 'Este conteúdo não foi encontrado no TMDB.',
  429: 'Foram muitos pedidos ao TMDB em pouco tempo. Espere um minuto e tente de novo.',
}

export class TmdbApiError extends Error {
  readonly status?: number

  constructor(message: string, options?: { status?: number; cause?: unknown }) {
    super(message, { cause: options?.cause })
    this.name = 'TmdbApiError'
    this.status = options?.status
  }
}

function getRequestErrorMessage(status: number | undefined): string {
  if (!status) return 'Verifique sua conexão com a internet e tente de novo.'
  if (status >= 500) return 'O serviço de filmes está fora do ar. Tente de novo em alguns minutos.'
  return STATUS_MESSAGES[status] ?? 'O TMDB recusou o pedido. Tente de novo em alguns minutos.'
}

export function isNotFoundError(error: unknown): boolean {
  return error instanceof TmdbApiError && error.status === 404
}

export function toTmdbApiError(error: unknown): TmdbApiError {
  if (error instanceof TmdbApiError) return error

  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    return new TmdbApiError(getRequestErrorMessage(status), { status, cause: error })
  }

  return new TmdbApiError('Algo inesperado aconteceu ao buscar os filmes.', { cause: error })
}
