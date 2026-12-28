import { MAX_NOTE_LENGTH } from '@/features/diary/lib/diaryEntries'
import { RATING_STEPS } from '@/features/diary/lib/rating'
import type { DiaryEntry } from '@/types/diary'
import type { SavedMovie } from '@/types/saved-movie'

export const BACKUP_VERSION = 1
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024

export type DeviceData = {
  favorites: SavedMovie[]
  watchlist: SavedMovie[]
  diary: DiaryEntry[]
  providers: number[]
}

export type DeviceDataCounts = Record<keyof DeviceData, number>

export type BackupFile = DeviceData & {
  app: 'framefy'
  version: number
  exportedAt: string
}

export type ParsedBackup =
  | { ok: true; data: DeviceData; skipped: number }
  | { ok: false; error: string }

const NOT_A_BACKUP: ParsedBackup = {
  ok: false,
  error: 'Este arquivo não é um backup do Framefy.',
}

const NEWER_VERSION: ParsedBackup = {
  ok: false,
  error: 'Este backup é de uma versão mais nova do Framefy. Recarregue a página e tente de novo.',
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const IMAGE_PATH = /^\/[\w.-]+$/

export function createBackupFile(data: DeviceData, exportedAt: Date): BackupFile {
  return { app: 'framefy', version: BACKUP_VERSION, exportedAt: exportedAt.toISOString(), ...data }
}

export function getBackupFileName(day: string): string {
  return `framefy-backup-${day}.json`
}

// A backup file can come from anywhere, so every item is checked field by field. Items that are
// broken are left out and counted; a file that is not a Framefy backup is refused as a whole.
export function parseBackupFile(text: string): ParsedBackup {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return NOT_A_BACKUP
  }

  if (!isRecord(json) || json.app !== 'framefy' || !isId(json.version)) return NOT_A_BACKUP
  if (json.version > BACKUP_VERSION) return NEWER_VERSION

  const favorites = parseList(json.favorites, parseMovie, (movie) => movie.id)
  const watchlist = parseList(json.watchlist, parseMovie, (movie) => movie.id)
  const diary = parseList(json.diary, parseDiaryEntry, (entry) => entry.id)
  const providers = parseList(
    json.providers,
    (id) => (isId(id) ? id : null),
    (id) => id,
  )
  if (!favorites || !watchlist || !diary || !providers) return NOT_A_BACKUP

  return {
    ok: true,
    data: {
      favorites: favorites.items,
      watchlist: watchlist.items,
      diary: diary.items,
      providers: providers.items,
    },
    skipped: favorites.skipped + watchlist.skipped + diary.skipped + providers.skipped,
  }
}

// Adds what is new in the backup after what is already saved. Nothing is removed, and an item
// that is in both keeps the copy on this device.
export function mergeDeviceData(
  current: DeviceData,
  incoming: DeviceData,
): { data: DeviceData; added: DeviceDataCounts } {
  const data: DeviceData = {
    favorites: mergeById(current.favorites, incoming.favorites, (movie) => movie.id),
    watchlist: mergeById(current.watchlist, incoming.watchlist, (movie) => movie.id),
    diary: mergeById(current.diary, incoming.diary, (entry) => entry.id),
    providers: mergeById(current.providers, incoming.providers, (id) => id),
  }

  return {
    data,
    added: {
      favorites: data.favorites.length - current.favorites.length,
      watchlist: data.watchlist.length - current.watchlist.length,
      diary: data.diary.length - current.diary.length,
      providers: data.providers.length - current.providers.length,
    },
  }
}

function mergeById<T>(current: T[], incoming: T[], keyOf: (item: T) => number): T[] {
  const saved = new Set(current.map(keyOf))
  return [...current, ...incoming.filter((item) => !saved.has(keyOf(item)))]
}

function parseList<T>(
  value: unknown,
  parseItem: (item: unknown) => T | null,
  keyOf: (item: T) => number,
): { items: T[]; skipped: number } | null {
  if (value === undefined) return { items: [], skipped: 0 }
  if (!Array.isArray(value)) return null

  const items: T[] = []
  const seen = new Set<number>()
  let skipped = 0

  for (const raw of value) {
    const item = parseItem(raw)
    if (item === null) {
      skipped += 1
    } else if (!seen.has(keyOf(item))) {
      seen.add(keyOf(item))
      items.push(item)
    }
  }

  return { items, skipped }
}

function parseMovie(value: unknown): SavedMovie | null {
  if (!isRecord(value) || !isId(value.id)) return null
  if (typeof value.title !== 'string' || value.title.trim() === '') return null

  return {
    id: value.id,
    title: value.title,
    overview: typeof value.overview === 'string' ? value.overview : '',
    poster_path: parseImagePath(value.poster_path),
    backdrop_path: parseImagePath(value.backdrop_path),
    release_date: parseDate(value.release_date) ?? '',
    vote_average:
      typeof value.vote_average === 'number' && value.vote_average >= 0 && value.vote_average <= 10
        ? value.vote_average
        : 0,
  }
}

function parseDiaryEntry(value: unknown): DiaryEntry | null {
  if (!isRecord(value) || !isId(value.id)) return null
  const movie = parseMovie(value.movie)
  if (!movie) return null

  return {
    id: value.id,
    movie,
    watchedOn: parseDate(value.watchedOn),
    rating:
      typeof value.rating === 'number' && RATING_STEPS.includes(value.rating) ? value.rating : null,
    note: typeof value.note === 'string' ? value.note.slice(0, MAX_NOTE_LENGTH) : '',
  }
}

function parseImagePath(value: unknown): string | null {
  return typeof value === 'string' && IMAGE_PATH.test(value) ? value : null
}

function parseDate(value: unknown): string | null {
  return typeof value === 'string' && ISO_DATE.test(value) ? value : null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}
