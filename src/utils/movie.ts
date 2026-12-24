import type { MovieVideo } from '@/types/tmdb/video'
import { parseLocalDate } from '@/utils/date'

export function getReleaseYear(releaseDate: string | undefined): string | null {
  return releaseDate?.slice(0, 4) || null
}

export function formatReleaseDate(
  releaseDate: string | undefined,
  dateStyle: 'short' | 'medium' = 'medium',
): string | null {
  if (!releaseDate) return null
  return parseLocalDate(releaseDate).toLocaleDateString('pt-BR', { dateStyle })
}

export function isUnreleased(releaseDate: string | undefined): boolean {
  if (!releaseDate) return false
  return parseLocalDate(releaseDate) > new Date()
}

export function formatRating(rating: number): string {
  return rating.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

export function formatCount(total: number, singular: string, plural: string): string {
  return `${total.toLocaleString('pt-BR')} ${total === 1 ? singular : plural}`
}

export function getYoutubeTrailerKey(videos: MovieVideo[] | undefined): string | null {
  if (!videos?.length) return null

  const youtube = videos.filter((v) => v.site === 'YouTube')
  const trailer =
    youtube.find((v) => v.type === 'Trailer' && v.official) ??
    youtube.find((v) => v.type === 'Trailer') ??
    youtube[0]

  return trailer?.key ?? null
}

export function formatRuntime(runtime: number | null | undefined): string | null {
  if (!runtime || runtime <= 0) return null
  const hours = Math.floor(runtime / 60)
  const minutes = runtime % 60
  if (hours === 0) return `${minutes}min`
  return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`
}
