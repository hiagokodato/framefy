import { parseLocalDate } from '@/utils/date'

const MAX_COUNT = 10_000
const LONG_TITLE_LENGTH = 24

export function getReleaseYear(releaseDate: string | undefined): string | null {
  return releaseDate?.slice(0, 4) || null
}

export function formatTitleWithYear(title: string, releaseDate: string | undefined): string {
  const year = getReleaseYear(releaseDate)
  return year ? `${title} (${year})` : title
}

export function isLongTitle(title: string): boolean {
  return title.length > LONG_TITLE_LENGTH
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
  if (total > MAX_COUNT) return `Mais de 10 mil ${plural}`
  return `${total.toLocaleString('pt-BR')} ${total === 1 ? singular : plural}`
}

export function formatRuntime(runtime: number | null | undefined): string | null {
  if (!runtime || runtime <= 0) return null
  const hours = Math.floor(runtime / 60)
  const minutes = runtime % 60
  if (hours === 0) return `${minutes}min`
  return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`
}
