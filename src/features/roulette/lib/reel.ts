import type { SavedMovie } from '@/types/saved-movie'

export type ReelItem = SavedMovie | null

export const REEL_CARD_WIDTH = 152
export const REEL_CARD_HEIGHT = 228
export const REEL_GAP = 16
export const REEL_SIDE_COUNT = 4
export const REEL_VISIBLE_COUNT = REEL_SIDE_COUNT * 2 + 1

const REEL_SPIN_COUNT = 28

export function getReelOffset(index: number): number {
  return -(index * (REEL_CARD_WIDTH + REEL_GAP) + REEL_CARD_WIDTH / 2)
}

export function pickRandomMovie(movies: SavedMovie[], avoid: SavedMovie | null): SavedMovie {
  const others = movies.filter((movie) => movie.id !== avoid?.id)
  const options = others.length > 0 ? others : movies
  return options[Math.floor(Math.random() * options.length)]
}

function pickSequence(movies: SavedMovie[], start: SavedMovie, count: number): SavedMovie[] {
  const sequence: SavedMovie[] = []
  let last = start
  while (sequence.length < count) {
    last = pickRandomMovie(movies, last)
    sequence.push(last)
  }
  return sequence
}

export function buildIdleReel(movies: SavedMovie[], center: SavedMovie): ReelItem[] {
  const cycle = [center, ...movies.filter((movie) => movie.id !== center.id)]

  return Array.from({ length: REEL_VISIBLE_COUNT }, (_, index) => {
    if (cycle.length === 1) return index === REEL_SIDE_COUNT ? center : null
    return cycle[(index + REEL_SIDE_COUNT * (cycle.length - 1)) % cycle.length]
  })
}

export function buildSpinReel(
  visible: ReelItem[],
  movies: SavedMovie[],
  winner: SavedMovie,
): ReelItem[] {
  return [
    ...visible,
    ...pickSequence(movies, winner, REEL_SPIN_COUNT).reverse(),
    winner,
    ...pickSequence(movies, winner, REEL_SIDE_COUNT),
  ]
}
