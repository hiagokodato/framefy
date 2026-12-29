import { describe, expect, it } from 'vitest'

import {
  BACKUP_VERSION,
  createBackupFile,
  getBackupFileName,
  mergeDeviceData,
  parseBackupFile,
  type DeviceData,
} from '@/features/backup/lib/backupFormat'
import { MAX_NOTE_LENGTH } from '@/features/diary/lib/diaryEntries'
import { diaryEntry, savedMovie } from '@/test/fixtures'

const NOT_A_BACKUP = 'Este arquivo não é um backup do Framefy.'

// The text of a backup file holding the given fields, with a valid header unless they replace it.
function backupText(fields: Record<string, unknown>): string {
  return JSON.stringify({
    app: 'framefy',
    version: BACKUP_VERSION,
    exportedAt: '2026-12-28T12:00:00.000Z',
    ...fields,
  })
}

function parseValid(text: string) {
  const parsed = parseBackupFile(text)
  if (!parsed.ok) throw new Error(`The backup was refused: ${parsed.error}`)
  return parsed
}

const sample: DeviceData = {
  favorites: [savedMovie(1), savedMovie(2, { poster_path: null, release_date: '' })],
  watchlist: [savedMovie(3)],
  diary: [diaryEntry(4), diaryEntry(5, { watchedOn: null, rating: null, note: 'Revi.' })],
  providers: [8, 337],
}

describe('createBackupFile', () => {
  it('writes the app, the format version and the export time with the data', () => {
    const file = createBackupFile(sample, new Date('2026-12-28T12:00:00.000Z'))

    expect(file).toEqual({
      app: 'framefy',
      version: BACKUP_VERSION,
      exportedAt: '2026-12-28T12:00:00.000Z',
      ...sample,
    })
  })

  it('makes a file that restores to exactly the same data', () => {
    const text = JSON.stringify(createBackupFile(sample, new Date()))

    expect(parseBackupFile(text)).toEqual({ ok: true, data: sample, skipped: 0 })
  })
})

describe('getBackupFileName', () => {
  it('names the file after the day it was made', () => {
    expect(getBackupFileName('2026-12-28')).toBe('framefy-backup-2026-12-28.json')
  })
})

describe('parseBackupFile', () => {
  it.each([
    ['text that is not JSON', 'not json'],
    ['an empty file', ''],
    ['JSON that is not an object', '[1, 2]'],
    ['null', 'null'],
    ['a file from another app', JSON.stringify({ app: 'other', version: 1 })],
    ['a file without a version', JSON.stringify({ app: 'framefy' })],
    ['a version that is not a whole number', backupText({ version: 1.5 })],
    ['a version written as text', backupText({ version: '1' })],
    ['a list that is an object', backupText({ favorites: { id: 1, title: 'Filme' } })],
    ['a list that is null', backupText({ diary: null })],
  ])('refuses %s', (_, text) => {
    expect(parseBackupFile(text)).toEqual({ ok: false, error: NOT_A_BACKUP })
  })

  it('asks for a reload when the backup comes from a newer version of the site', () => {
    expect(parseBackupFile(backupText({ version: BACKUP_VERSION + 1 }))).toEqual({
      ok: false,
      error:
        'Este backup é de uma versão mais nova do Framefy. Recarregue a página e tente de novo.',
    })
  })

  it('reads a missing list as an empty one', () => {
    expect(parseBackupFile(backupText({ favorites: [savedMovie(1)] }))).toEqual({
      ok: true,
      data: { favorites: [savedMovie(1)], watchlist: [], diary: [], providers: [] },
      skipped: 0,
    })
  })

  it('leaves out broken items, counts them and keeps the rest', () => {
    const parsed = parseValid(
      backupText({
        favorites: [
          savedMovie(1),
          { id: 2 },
          null,
          'Filme',
          savedMovie(-3),
          savedMovie(4.5),
          savedMovie(5, { title: '   ' }),
        ],
        watchlist: [savedMovie(6), { title: 'Sem id' }],
        diary: [diaryEntry(7), { id: 8, movie: { id: 9 } }, { id: 10 }],
        providers: [8, '337', 0, 119],
      }),
    )

    expect(parsed.data).toEqual({
      favorites: [savedMovie(1)],
      watchlist: [savedMovie(6)],
      diary: [diaryEntry(7)],
      providers: [8, 119],
    })
    expect(parsed.skipped).toBe(6 + 1 + 2 + 2)
  })

  it('keeps the first copy of a repeated item without counting the second as broken', () => {
    const parsed = parseValid(
      backupText({
        favorites: [savedMovie(1, { title: 'Primeira' }), savedMovie(1, { title: 'Segunda' })],
        providers: [8, 8],
      }),
    )

    expect(parsed.data.favorites).toEqual([savedMovie(1, { title: 'Primeira' })])
    expect(parsed.data.providers).toEqual([8])
    expect(parsed.skipped).toBe(0)
  })

  it('keeps only the fields the site uses', () => {
    const parsed = parseValid(
      backupText({
        favorites: [{ ...savedMovie(1), adult: true, html: '<img src=x onerror=alert(1)>' }],
        diary: [{ ...diaryEntry(2), extra: 'campo' }],
      }),
    )

    expect(parsed.data.favorites[0]).toStrictEqual(savedMovie(1))
    expect(parsed.data.diary[0]).toStrictEqual(diaryEntry(2))
  })

  it('fills optional movie fields that are missing', () => {
    const parsed = parseValid(backupText({ favorites: [{ id: 1, title: 'Só o básico' }] }))

    expect(parsed.data.favorites).toEqual([
      {
        id: 1,
        title: 'Só o básico',
        overview: '',
        poster_path: null,
        backdrop_path: null,
        release_date: '',
        vote_average: 0,
      },
    ])
  })

  // Images are loaded from TMDB by path, so anything else could load an image from another site.
  it.each([
    'https://example.com/pixel.png',
    '//example.com/pixel.png',
    '/a/../../pixel.png',
    'poster.jpg',
    '/poster.jpg?size=1',
    'javascript:alert(1)',
  ])('drops the image path %s', (path) => {
    const parsed = parseValid(
      backupText({ favorites: [savedMovie(1, { poster_path: path, backdrop_path: path })] }),
    )

    expect(parsed.data.favorites[0]).toMatchObject({ poster_path: null, backdrop_path: null })
  })

  it.each(['28/12/2026', '2026-12-28T00:00:00Z', '2026-1-5', '2026-02-31'])(
    'drops the release date %s, which is not a day in the YYYY-MM-DD format',
    (date) => {
      const parsed = parseValid(
        backupText({ favorites: [{ id: 1, title: 'Filme', release_date: date }] }),
      )

      expect(parsed.data.favorites[0].release_date).toBe('')
    },
  )

  it.each([
    [7.5, 7.5],
    [0, 0],
    [10, 10],
    [-1, 0],
    [11, 0],
    ['8', 0],
  ])('reads a TMDB score of %o as %o', (score, expected) => {
    const parsed = parseValid(
      backupText({ favorites: [{ id: 1, title: 'Filme', vote_average: score }] }),
    )

    expect(parsed.data.favorites[0].vote_average).toBe(expected)
  })

  it.each([
    [0.5, 0.5],
    [4.5, 4.5],
    [5, 5],
    [0, null],
    [4.3, null],
    [6, null],
    ['4', null],
  ])('reads a diary rating of %o as %o, as only half stars up to 5 exist', (rating, expected) => {
    const parsed = parseValid(backupText({ diary: [{ ...diaryEntry(1), rating }] }))

    expect(parsed.data.diary[0].rating).toBe(expected)
  })

  it('keeps diary entries without a valid watch date, as undated', () => {
    const parsed = parseValid(
      backupText({
        diary: [
          diaryEntry(1, { watchedOn: null }),
          diaryEntry(2, { watchedOn: 'ontem' }),
          diaryEntry(3, { watchedOn: '2024-99-99' }),
        ],
      }),
    )

    expect(parsed.data.diary.map((entry) => entry.watchedOn)).toEqual([null, null, null])
    expect(parsed.skipped).toBe(0)
  })

  it('cuts diary notes to the length the diary form allows', () => {
    const parsed = parseValid(
      backupText({
        diary: [
          diaryEntry(1, { note: 'a'.repeat(MAX_NOTE_LENGTH + 50) }),
          { ...diaryEntry(2), note: 42 },
        ],
      }),
    )

    expect(parsed.data.diary[0].note).toHaveLength(MAX_NOTE_LENGTH)
    expect(parsed.data.diary[1].note).toBe('')
  })
})

describe('mergeDeviceData', () => {
  it('adds what is new after what the device already has and counts it', () => {
    const current: DeviceData = {
      favorites: [savedMovie(1)],
      watchlist: [],
      diary: [diaryEntry(10)],
      providers: [8],
    }
    const incoming: DeviceData = {
      favorites: [savedMovie(2), savedMovie(1)],
      watchlist: [savedMovie(3)],
      diary: [diaryEntry(10), diaryEntry(11)],
      providers: [8, 337],
    }

    expect(mergeDeviceData(current, incoming)).toEqual({
      data: {
        favorites: [savedMovie(1), savedMovie(2)],
        watchlist: [savedMovie(3)],
        diary: [diaryEntry(10), diaryEntry(11)],
        providers: [8, 337],
      },
      added: { favorites: 1, watchlist: 1, diary: 1, providers: 1 },
    })
  })

  it('keeps the copy on this device of an item that is in both', () => {
    const current: DeviceData = {
      favorites: [savedMovie(1, { title: 'Daqui' })],
      watchlist: [],
      diary: [diaryEntry(10, { note: 'Nota daqui' })],
      providers: [],
    }
    const incoming: DeviceData = {
      favorites: [savedMovie(1, { title: 'Do backup' })],
      watchlist: [],
      diary: [diaryEntry(10, { note: 'Nota do backup' })],
      providers: [],
    }

    const { data, added } = mergeDeviceData(current, incoming)

    expect(data.favorites).toEqual([savedMovie(1, { title: 'Daqui' })])
    expect(data.diary).toEqual([diaryEntry(10, { note: 'Nota daqui' })])
    expect(added).toEqual({ favorites: 0, watchlist: 0, diary: 0, providers: 0 })
  })

  it('leaves the lists it was given as they were', () => {
    const current = structuredClone(sample)
    const incoming: DeviceData = {
      favorites: [savedMovie(20)],
      watchlist: [],
      diary: [],
      providers: [119],
    }

    mergeDeviceData(current, incoming)

    expect(current).toEqual(sample)
    expect(incoming.favorites).toEqual([savedMovie(20)])
  })
})
