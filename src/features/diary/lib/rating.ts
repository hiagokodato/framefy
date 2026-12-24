export const MAX_STARS = 5

export const RATING_STEPS = Array.from({ length: MAX_STARS * 2 }, (_, index) => (index + 1) / 2)

export function formatStars(value: number): string {
  return value.toLocaleString('pt-BR')
}
