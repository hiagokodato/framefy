import { describe, expect, it, vi } from 'vitest'

import {
  buildIdleReel,
  buildSpinReel,
  getReelOffset,
  pickRandomMovie,
  REEL_CARD_WIDTH,
  REEL_GAP,
  REEL_SIDE_COUNT,
  REEL_VISIBLE_COUNT,
  type ReelItem,
} from '@/features/roulette/lib/reel'
import { savedMovie } from '@/test/fixtures'

const movies = [savedMovie(1), savedMovie(2), savedMovie(3), savedMovie(4)]

const ids = (reel: ReelItem[]) => reel.map((item) => item?.id ?? null)

// The roulette animates the reel to the card at this index, which is where the winner must be.
const stopIndex = (reel: ReelItem[]) => reel.length - 1 - REEL_SIDE_COUNT

describe('getReelOffset', () => {
  it('moves the reel by half a card for the first card and by a card and a gap for each next one', () => {
    expect(getReelOffset(0)).toBe(-REEL_CARD_WIDTH / 2)
    expect(getReelOffset(4) - getReelOffset(5)).toBe(REEL_CARD_WIDTH + REEL_GAP)
  })
})

describe('pickRandomMovie', () => {
  it('picks the movie at the random position', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5)

    expect(pickRandomMovie(movies, null)).toBe(movies[2])
  })

  it('never picks the movie to avoid when there is another one', () => {
    const random = vi.spyOn(Math, 'random')

    random.mockReturnValue(0)
    expect(pickRandomMovie(movies, movies[0])).toBe(movies[1])

    random.mockReturnValue(0.999)
    expect(pickRandomMovie(movies, movies[3])).toBe(movies[2])
  })

  it('picks the only movie even when it is the one to avoid', () => {
    expect(pickRandomMovie([movies[0]], movies[0])).toBe(movies[0])
  })
})

describe('buildIdleReel', () => {
  it('puts the chosen movie in the middle and repeats the list around it', () => {
    const reel = buildIdleReel(movies, movies[2])

    expect(reel).toHaveLength(REEL_VISIBLE_COUNT)
    expect(reel[REEL_SIDE_COUNT]).toBe(movies[2])
    expect(ids(reel)).toEqual([3, 1, 2, 4, 3, 1, 2, 4, 3])
  })

  it('never shows a movie next to itself with two movies', () => {
    expect(ids(buildIdleReel(movies.slice(0, 2), movies[0]))).toEqual([1, 2, 1, 2, 1, 2, 1, 2, 1])
  })

  it('shows a single movie alone in the middle', () => {
    expect(ids(buildIdleReel([movies[0]], movies[0]))).toEqual([
      null,
      null,
      null,
      null,
      1,
      null,
      null,
      null,
      null,
    ])
  })
})

describe('buildSpinReel', () => {
  it('starts with the cards on screen and stops on the winner, with cards after it', () => {
    const visible = buildIdleReel(movies, movies[0])
    const reel = buildSpinReel(visible, movies, movies[3])

    expect(reel.slice(0, REEL_VISIBLE_COUNT)).toEqual(visible)
    expect(reel[stopIndex(reel)]).toBe(movies[3])
    expect(reel.slice(stopIndex(reel) + 1)).toHaveLength(REEL_SIDE_COUNT)
    expect(reel).not.toContain(null)
  })

  it('never shows the same movie twice in a row while spinning', () => {
    const visible = buildIdleReel(movies, movies[0])

    for (let round = 0; round < 50; round += 1) {
      const spinning = ids(buildSpinReel(visible, movies, movies[round % movies.length])).slice(
        REEL_VISIBLE_COUNT,
      )
      const repeats = spinning.filter((id, index) => index > 0 && id === spinning[index - 1])

      expect(repeats).toEqual([])
    }
  })
})
