import { LOGO_CORNERS, LOGO_PLAY, LOGO_SIZE } from '@/components/ui/logo-paths'
import { MAX_STARS } from '@/features/diary/lib/rating'

export const COLORS = {
  curtain: '#8a0e28',
  bg: '#180a10',
  card: '#3a1c2a',
  text: '#faf0f2',
  muted: '#c0a4ae',
  frame: '#ffe2be',
  star: '#ffca72',
  primary: '#d61c3a',
}

export const FONT_FAMILY = '"Archivo Variable", Archivo, system-ui, sans-serif'

type Shades = [offset: number, color: string][]

const FOLD_WIDTH = 90
const FOLD_SHADES: Shades = [
  [0, 'rgb(0 0 0 / 0.34)'],
  [0.3, 'rgb(0 0 0 / 0)'],
  [0.5, 'rgb(255 255 255 / 0.06)'],
  [0.7, 'rgb(0 0 0 / 0)'],
  [1, 'rgb(0 0 0 / 0.34)'],
]
const CURTAIN_SHADES: Shades = [
  [0, 'rgb(0 0 0 / 0.6)'],
  [0.2, 'rgb(0 0 0 / 0)'],
  [0.8, 'rgb(0 0 0 / 0)'],
  [1, 'rgb(0 0 0 / 0.5)'],
]

const TICKET_RADIUS = 40
const NOTCH_RADIUS = 32
const TEAR_DASH = 14
const TEAR_MARGIN = 47

const CORNER_LENGTH = 46
const CORNER_RADIUS = 22

const STAR_SIZE = 24
const STAR_PATH =
  'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z'

type TextOptions = {
  size: number
  weight?: number
  condensed?: boolean
  color?: string
  align?: CanvasTextAlign
  maxWidth?: number
}

function drawIsolated(ctx: CanvasRenderingContext2D, drawShape: () => void) {
  ctx.save()
  drawShape()
  ctx.restore()
}

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: TextOptions,
): number {
  const { size, weight = 600, condensed = false, color = COLORS.text } = options
  const setSize = (pixels: number) => {
    ctx.font = `${weight} ${condensed ? 'condensed ' : ''}${pixels}px ${FONT_FAMILY}`
    return ctx.measureText(text).width
  }

  let width = setSize(size)
  if (options.maxWidth && width > options.maxWidth) {
    width = setSize((size * options.maxWidth) / width)
  }

  ctx.fillStyle = color
  ctx.textAlign = options.align ?? 'left'
  ctx.fillText(text, x, y)
  return width
}

function fillWithShades(
  ctx: CanvasRenderingContext2D,
  shades: Shades,
  gradient: CanvasGradient,
  area: [x: number, y: number, width: number, height: number],
) {
  for (const [offset, color] of shades) gradient.addColorStop(offset, color)
  ctx.fillStyle = gradient
  ctx.fillRect(...area)
}

export function drawCurtain(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = COLORS.curtain
  ctx.fillRect(0, 0, width, height)

  for (let x = 0; x < width; x += FOLD_WIDTH) {
    const fold = ctx.createLinearGradient(x, 0, x + FOLD_WIDTH, 0)
    fillWithShades(ctx, FOLD_SHADES, fold, [x, 0, FOLD_WIDTH, height])
  }

  const shadow = ctx.createLinearGradient(0, 0, 0, height)
  fillWithShades(ctx, CURTAIN_SHADES, shadow, [0, 0, width, height])
}

export function drawTicket(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tear: number,
) {
  drawIsolated(ctx, () => {
    ctx.beginPath()
    ctx.moveTo(TICKET_RADIUS, 0)
    ctx.arcTo(width, 0, width, height, TICKET_RADIUS)
    ctx.arc(width, tear, NOTCH_RADIUS, -Math.PI / 2, Math.PI / 2, true)
    ctx.arcTo(width, height, 0, height, TICKET_RADIUS)
    ctx.arcTo(0, height, 0, 0, TICKET_RADIUS)
    ctx.arc(0, tear, NOTCH_RADIUS, Math.PI / 2, -Math.PI / 2, true)
    ctx.arcTo(0, 0, width, 0, TICKET_RADIUS)
    ctx.shadowColor = 'rgb(0 0 0 / 0.55)'
    ctx.shadowBlur = 70
    ctx.shadowOffsetY = 24
    ctx.fillStyle = COLORS.bg
    ctx.fill()
  })

  drawIsolated(ctx, () => {
    ctx.beginPath()
    ctx.moveTo(TEAR_MARGIN, tear)
    ctx.lineTo(width - TEAR_MARGIN, tear)
    ctx.setLineDash([TEAR_DASH, TEAR_DASH])
    ctx.lineWidth = 4
    ctx.strokeStyle = 'rgb(192 164 174 / 0.4)'
    ctx.stroke()
  })
}

export function drawPoster(
  ctx: CanvasRenderingContext2D,
  poster: HTMLImageElement,
  centerX: number,
  centerY: number,
  width: number,
) {
  const height = width * 1.5
  const left = centerX - width / 2
  const top = centerY - height / 2

  drawIsolated(ctx, () => {
    ctx.beginPath()
    ctx.roundRect(left, top, width, height, 14)
    ctx.clip()
    ctx.drawImage(poster, left, top, width, height)
  })
}

export function drawFocusCorners(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  width: number,
  height: number,
) {
  drawIsolated(ctx, () => {
    ctx.translate(centerX, centerY)
    ctx.beginPath()
    for (const sideX of [-1, 1]) {
      for (const sideY of [-1, 1]) {
        const x = (sideX * width) / 2
        const y = (sideY * height) / 2
        ctx.moveTo(x, y - sideY * CORNER_LENGTH)
        ctx.arcTo(x, y, x - sideX * CORNER_LENGTH, y, CORNER_RADIUS)
        ctx.lineTo(x - sideX * CORNER_LENGTH, y)
      }
    }
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    ctx.strokeStyle = COLORS.frame
    ctx.stroke()
  })
}

export function drawStars(
  ctx: CanvasRenderingContext2D,
  value: number,
  x: number,
  y: number,
  size: number,
) {
  const star = new Path2D(STAR_PATH)
  const fillRow = (color: string) => {
    ctx.fillStyle = color
    for (let index = 0; index < MAX_STARS; index++) {
      drawIsolated(ctx, () => {
        ctx.translate(x + index * size, y)
        ctx.scale(size / STAR_SIZE, size / STAR_SIZE)
        ctx.fill(star)
      })
    }
  }

  fillRow(COLORS.card)
  drawIsolated(ctx, () => {
    ctx.beginPath()
    ctx.rect(x, y, size * value, size)
    ctx.clip()
    fillRow(COLORS.star)
  })
}

export function drawLogoMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  drawIsolated(ctx, () => {
    ctx.translate(x, y)
    ctx.scale(size / LOGO_SIZE, size / LOGO_SIZE)
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.strokeStyle = COLORS.text
    ctx.stroke(new Path2D(LOGO_CORNERS))
    ctx.fillStyle = COLORS.text
    ctx.fill(new Path2D(LOGO_PLAY))
  })
}
