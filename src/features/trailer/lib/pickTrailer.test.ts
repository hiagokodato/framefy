import { describe, expect, it } from 'vitest'

import { pickTrailer } from '@/features/trailer/lib/pickTrailer'
import type { MovieVideo } from '@/types/tmdb/video'

let lastId = 0

// An official Brazilian trailer on YouTube, unless the overrides say otherwise.
function video(overrides: Partial<MovieVideo> = {}): MovieVideo {
  lastId += 1
  return {
    id: `video-${lastId}`,
    key: `key-${lastId}`,
    name: 'Trailer Oficial',
    site: 'YouTube',
    type: 'Trailer',
    official: true,
    iso_639_1: 'pt',
    iso_3166_1: 'BR',
    ...overrides,
  }
}

const english = (overrides: Partial<MovieVideo> = {}) =>
  video({ iso_639_1: 'en', iso_3166_1: 'US', name: 'Official Trailer', ...overrides })

describe('pickTrailer', () => {
  it('returns nothing when there are no videos', () => {
    expect(pickTrailer(undefined, 'pt')).toBeUndefined()
    expect(pickTrailer([], 'pt')).toBeUndefined()
  })

  it('only picks a video in the language asked for', () => {
    const trailer = english()

    expect(pickTrailer([trailer], 'pt')).toBeUndefined()
    expect(pickTrailer([trailer], 'en')).toBe(trailer)
  })

  it('only picks trailers and teasers on YouTube', () => {
    const videos = [
      video({ site: 'Vimeo' }),
      video({ type: 'Featurette', name: 'Making of' }),
      video({ type: 'Clip', name: 'Cena' }),
    ]

    expect(pickTrailer(videos, 'pt')).toBeUndefined()
  })

  it('leaves out TV ads sent as trailers', () => {
    expect(pickTrailer([video({ name: 'Chamada da Sessão da Tarde' })], 'pt')).toBeUndefined()
    expect(pickTrailer([video({ name: 'Comercial Globo' })], 'pt')).toBeUndefined()
  })

  it('trusts a video whose name says it is a trailer or a teaser', () => {
    const trailer = video({ name: 'Trailer Dublado - Comercial' })

    expect(pickTrailer([trailer], 'pt')).toBe(trailer)
  })

  it('leaves out Portuguese teasers whose name does not say teaser', () => {
    const teaser = video({ type: 'Teaser', name: 'Teaser Oficial' })

    expect(pickTrailer([video({ type: 'Teaser', name: 'Vem aí' })], 'pt')).toBeUndefined()
    expect(pickTrailer([teaser], 'pt')).toBe(teaser)
    expect(pickTrailer([english({ type: 'Teaser', name: 'First Look' })], 'en')).toBeDefined()
  })

  it('prefers a video made for Brazil over any other quality', () => {
    const fromPortugal = video({ iso_3166_1: 'PT', name: 'Trailer Oficial Dublado' })
    const fromBrazil = video({ name: 'Vem aí', official: false })

    expect(pickTrailer([fromPortugal, fromBrazil], 'pt')).toBe(fromBrazil)
  })

  it('prefers a video called trailer', () => {
    const called = video({ name: 'Trailer Oficial' })

    expect(pickTrailer([video({ name: 'Vem aí' }), called], 'pt')).toBe(called)
  })

  it('prefers the dubbed trailer in Portuguese', () => {
    const dubbed = video({ name: 'Trailer Dublado' })

    expect(pickTrailer([video({ name: 'Trailer Oficial' }), dubbed], 'pt')).toBe(dubbed)
  })

  it('prefers the original audio in other languages', () => {
    const original = english({ name: 'Official Trailer' })

    expect(pickTrailer([english({ name: 'Trailer (dubbed)' }), original], 'en')).toBe(original)
  })

  it('prefers a trailer to a teaser', () => {
    const trailer = video({ type: 'Trailer', name: 'Trailer' })

    expect(pickTrailer([video({ type: 'Teaser', name: 'Teaser' }), trailer], 'pt')).toBe(trailer)
  })

  it('prefers a trailer without subtitles', () => {
    const plain = video({ name: 'Trailer' })

    expect(pickTrailer([video({ name: 'Trailer leg' }), plain], 'pt')).toBe(plain)
  })

  it('prefers an official video', () => {
    const official = video({ official: true })

    expect(pickTrailer([video({ official: false }), official], 'pt')).toBe(official)
  })

  it('keeps the order of the API between videos that are equally good', () => {
    const first = video()

    expect(pickTrailer([first, video()], 'pt')).toBe(first)
  })
})
