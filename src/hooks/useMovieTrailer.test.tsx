// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useMovieTrailer } from '@/hooks/useMovieTrailer'
import { fetchMovieDetails, fetchOriginalVideos } from '@/services/tmdb'
import { movie } from '@/test/fixtures'
import { advanceTime, render } from '@/test/render'
import type { MovieDetailsResponse } from '@/types/tmdb/movie'
import type { MovieVideo } from '@/types/tmdb/video'

vi.mock('@/services/tmdb', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/tmdb')>()),
  fetchMovieDetails: vi.fn(),
  fetchOriginalVideos: vi.fn(),
}))

function trailerIn(language: string): MovieVideo {
  return {
    id: language,
    key: language,
    name: 'Trailer',
    site: 'YouTube',
    type: 'Trailer',
    official: true,
    iso_639_1: language,
    iso_3166_1: 'US',
  }
}

function Trailer() {
  const { trailer, isLoading } = useMovieTrailer(1)
  return `${isLoading ? 'carregando' : 'pronto'}: ${trailer?.key ?? 'nenhum'}`
}

function mockDetails(originalLanguage: string, videos: MovieVideo[]) {
  vi.mocked(fetchMovieDetails).mockResolvedValue({
    ...movie(1, { original_language: originalLanguage }),
    videos: { results: videos },
  } as MovieDetailsResponse)
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useMovieTrailer', () => {
  it('waits for the videos in the original language instead of starting with another one', async () => {
    mockDetails('ko', [trailerIn('en')])
    vi.mocked(fetchOriginalVideos).mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 500, [trailerIn('ko')])),
    )

    const { container } = await render(<Trailer />)
    await advanceTime(100)
    expect(container.textContent).toBe('carregando: nenhum')

    await advanceTime(500)
    expect(container.textContent).toBe('pronto: ko')
  })

  it('falls back to English when the original language has no trailer', async () => {
    mockDetails('ko', [trailerIn('en')])
    vi.mocked(fetchOriginalVideos).mockResolvedValue([])

    const { container } = await render(<Trailer />)
    await advanceTime(100)

    expect(container.textContent).toBe('pronto: en')
  })

  it('uses the trailer in Portuguese right away', async () => {
    mockDetails('ko', [trailerIn('en'), trailerIn('pt')])
    vi.mocked(fetchOriginalVideos).mockClear()

    const { container } = await render(<Trailer />)
    await advanceTime(100)

    expect(container.textContent).toBe('pronto: pt')
    expect(fetchOriginalVideos).not.toHaveBeenCalled()
  })
})
