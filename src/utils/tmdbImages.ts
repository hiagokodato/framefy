import { TMDB_IMAGE_BASE_URL } from '@/utils/env'

export type TmdbImageSize =
  | 'w92'
  | 'w154'
  | 'w185'
  | 'w300'
  | 'w342'
  | 'w500'
  | 'w780'
  | 'w1280'
  | 'original'

export function getTmdbImageUrl(
  path: string | null | undefined,
  size: TmdbImageSize = 'w500',
): string | null {
  if (!path) return null
  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`
}
