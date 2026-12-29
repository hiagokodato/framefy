import {
  COLORS,
  drawCurtain,
  drawFocusCorners,
  drawLogoMark,
  drawPoster,
  drawStars,
  drawText,
  drawTicket,
  FONT_FAMILY,
} from '@/features/recap/lib/canvasShapes'
import type { GenreCount } from '@/features/recap/lib/watchTotals'
import { formatCount, formatRating, formatRuntime } from '@/utils/movie'
import { getTmdbImageUrl } from '@/utils/tmdbImages'

const WIDTH = 1080
const HEIGHT = 1920
const BRAND_HEIGHT = 190

const TICKET_WIDTH = 920
const PADDING = 72
const CONTENT_WIDTH = TICKET_WIDTH - PADDING * 2
const CENTER = TICKET_WIDTH / 2

const ROW_HEIGHT = 62
const NAME_WIDTH = 300
const CHART_LEFT = PADDING + NAME_WIDTH
const CHART_WIDTH = CONTENT_WIDTH - NAME_WIDTH - 90
const BAR_HEIGHT = 26
const MIN_BAR_WIDTH = 8
const RATING_STAR_SIZE = 50

const POSTERS_CENTER_Y = 490
const FOCUS_GAP = 36
const POSTER_SPOTS = [
  [{ x: 0, width: 284 }],
  [
    { x: -155, width: 270 },
    { x: 155, width: 270 },
  ],
  [
    { x: 0, width: 284 },
    { x: -275, width: 226 },
    { x: 275, width: 226 },
  ],
]

export type RecapImageContent = {
  year: string
  minutes: number
  movieCount: number
  sessionCount: number
  averageRating: number | null
  genres: GenreCount[]
  posterPaths: string[]
}

export type RecapImage = {
  file: File
  url: string
}

function loadPoster(path: string): Promise<HTMLImageElement | null> {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.src = `${getTmdbImageUrl(path, 'w342')}?canvas`
  return image.decode().then(
    () => image,
    () => null,
  )
}

function drawPosters(ctx: CanvasRenderingContext2D, posters: HTMLImageElement[]) {
  const spots = POSTER_SPOTS[posters.length - 1]
  spots.forEach(({ x, width }, index) => {
    drawPoster(ctx, posters[index], CENTER + x, POSTERS_CENTER_Y, width)
  })

  const [{ x, width }] = spots
  const height = width * 1.5
  drawFocusCorners(ctx, CENTER + x, POSTERS_CENTER_Y, width + FOCUS_GAP, height + FOCUS_GAP)
}

function drawRowText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
  drawText(ctx, text, x, y + 13, { size: 36, maxWidth: NAME_WIDTH - 20 })
}

function drawGenre(
  ctx: CanvasRenderingContext2D,
  { name, count }: GenreCount,
  maxCount: number,
  y: number,
) {
  const barWidth = Math.max(MIN_BAR_WIDTH, (CHART_WIDTH * count) / maxCount)

  drawRowText(ctx, name, PADDING, y)
  ctx.beginPath()
  ctx.roundRect(CHART_LEFT, y - BAR_HEIGHT / 2, barWidth, BAR_HEIGHT, [0, 8, 8, 0])
  ctx.fillStyle = COLORS.primary
  ctx.fill()
  drawRowText(ctx, String(count), CHART_LEFT + barWidth + 18, y)
}

function drawAverageRating(ctx: CanvasRenderingContext2D, rating: number, y: number) {
  const starsTop = y - RATING_STAR_SIZE / 2
  const halfStars = Math.round(rating * 2) / 2

  drawRowText(ctx, 'Nota média', PADDING, y)
  drawStars(ctx, halfStars, CHART_LEFT, starsTop, RATING_STAR_SIZE)
  drawRowText(ctx, formatRating(rating), CHART_LEFT + RATING_STAR_SIZE * 5 + 18, y)
}

function drawBrand(ctx: CanvasRenderingContext2D, y: number) {
  const markSize = 54
  const gap = 16
  const textLeft = CENTER - 98 + (markSize + gap) / 2

  drawLogoMark(ctx, textLeft - gap - markSize, y - 48, markSize)
  drawText(ctx, 'Framefy', textLeft, y, { size: 62, weight: 800, condensed: true })
  drawText(ctx, window.location.host, CENTER, y + 56, {
    size: 30,
    weight: 500,
    align: 'center',
    color: COLORS.frame,
  })
}

function drawRecap(
  ctx: CanvasRenderingContext2D,
  content: RecapImageContent,
  posters: HTMLImageElement[],
) {
  const { year, minutes, movieCount, sessionCount, averageRating, genres } = content
  const time = formatRuntime(minutes)
  const movies = formatCount(movieCount, 'filme', 'filmes')
  const sessions = formatCount(sessionCount, 'sessão', 'sessões')
  const counts = [time && movies, sessionCount > movieCount && sessions].filter(Boolean)

  const tear = posters.length > 0 ? 760 : 260
  const genresTop = tear + 400
  const ratingTop = genresTop + genres.length * ROW_HEIGHT + 20
  const ticketHeight = averageRating === null ? ratingTop + 10 : ratingTop + 92

  drawCurtain(ctx, WIDTH, HEIGHT)
  ctx.translate((WIDTH - TICKET_WIDTH) / 2, (HEIGHT - ticketHeight - BRAND_HEIGHT) / 2)
  drawTicket(ctx, TICKET_WIDTH, ticketHeight, tear)

  const headline = {
    weight: 800,
    condensed: true,
    align: 'center',
    maxWidth: CONTENT_WIDTH,
  } as const
  drawText(ctx, `Meu ${year} em filmes`, CENTER, 170, { ...headline, size: 124 })
  if (posters.length > 0) drawPosters(ctx, posters)
  drawText(ctx, time ?? movies, CENTER, tear + 220, { ...headline, size: 210 })
  drawText(ctx, counts.join(' em '), CENTER, tear + 298, {
    size: 46,
    weight: 500,
    align: 'center',
    color: COLORS.muted,
  })

  genres.forEach((genre, index) => {
    drawGenre(ctx, genre, genres[0].count, genresTop + index * ROW_HEIGHT)
  })
  if (averageRating !== null) drawAverageRating(ctx, averageRating, ratingTop)

  drawBrand(ctx, ticketHeight + 110)
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function renderRecapImage(content: RecapImageContent): Promise<RecapImage> {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This browser has no canvas')

  const [posters] = await Promise.all([
    Promise.all(content.posterPaths.map(loadPoster)),
    document.fonts.load(`800 condensed 100px ${FONT_FAMILY}`),
  ])
  drawRecap(
    ctx,
    content,
    posters.filter((poster) => poster !== null),
  )

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.92)
  })
  if (!blob) throw new Error('The browser could not create the image')

  return {
    file: new File([blob], `framefy-${content.year}.jpg`, { type: blob.type }),
    url: await toDataUrl(blob),
  }
}
