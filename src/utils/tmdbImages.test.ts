import { describe, expect, it, vi } from 'vitest'

// The image server is read once, when the module loads, so each test loads it again.
async function loadWithImageServer(value: string | undefined) {
  vi.stubEnv('VITE_TMDB_IMAGE_BASE_URL', value)
  vi.resetModules()
  const { getTmdbImageUrl } = await import('@/utils/tmdbImages')
  return getTmdbImageUrl
}

describe('getTmdbImageUrl', () => {
  it('builds the image address on TMDB from the path and the size', async () => {
    const getTmdbImageUrl = await loadWithImageServer(undefined)

    expect(getTmdbImageUrl('/abc.jpg')).toBe('https://image.tmdb.org/t/p/w500/abc.jpg')
    expect(getTmdbImageUrl('/abc.jpg', 'original')).toBe(
      'https://image.tmdb.org/t/p/original/abc.jpg',
    )
  })

  it('returns null for a movie without that image', async () => {
    const getTmdbImageUrl = await loadWithImageServer(undefined)

    expect(getTmdbImageUrl(null)).toBeNull()
    expect(getTmdbImageUrl(undefined)).toBeNull()
    expect(getTmdbImageUrl('')).toBeNull()
  })

  it('uses the image server set in VITE_TMDB_IMAGE_BASE_URL, without spaces around it', async () => {
    const getTmdbImageUrl = await loadWithImageServer(' https://images.example.com/t/p ')

    expect(getTmdbImageUrl('/abc.jpg', 'w342')).toBe('https://images.example.com/t/p/w342/abc.jpg')
  })

  it('uses TMDB when VITE_TMDB_IMAGE_BASE_URL is blank', async () => {
    const getTmdbImageUrl = await loadWithImageServer('  ')

    expect(getTmdbImageUrl('/abc.jpg')).toBe('https://image.tmdb.org/t/p/w500/abc.jpg')
  })
})
