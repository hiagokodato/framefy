/// <reference types="node" />
import { readFileSync } from 'node:fs'

import { GET as getFromTmdb } from './tmdb.js'

type Movie = {
  title: string
  overview: string
  release_date?: string
  backdrop_path: string | null
  poster_path: string | null
}

type MetaTags = Record<string, string>

const PAGE = readFileSync('dist/index.html', 'utf8')
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p'
const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
}

export async function GET(request: Request): Promise<Response> {
  const { origin, searchParams } = new URL(request.url)
  const id = Number(searchParams.get('id'))
  const movie = await fetchMovie(id, origin)
  const html = movie ? describeMovie(PAGE, movie, `${origin}/movie/${id}`) : PAGE

  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}

export { GET as HEAD }

async function fetchMovie(id: number, origin: string): Promise<Movie | null> {
  try {
    const response = await getFromTmdb(new Request(`${origin}/api/tmdb/movie/${id}?language=pt-BR`))
    return response.ok ? ((await response.json()) as Movie) : null
  } catch {
    return null
  }
}

function describeMovie(html: string, movie: Movie, url: string): string {
  const year = movie.release_date?.slice(0, 4)
  const title = year ? `${movie.title} (${year})` : movie.title
  const tags: MetaTags = {
    'og:type': 'video.movie',
    'og:url': url,
    'og:title': title,
    ...getDescriptionTags(movie),
    ...getImageTags(movie),
  }

  return Object.entries(tags).reduce(
    setMetaTag,
    html.replace(/<title>[^<]*/, () => `<title>${escapeHtml(title)} | Framefy`),
  )
}

function getDescriptionTags({ overview }: Movie): MetaTags {
  return overview ? { description: overview, 'og:description': overview } : {}
}

function getImageTags({ backdrop_path: backdrop, poster_path: poster }: Movie): MetaTags {
  if (backdrop) {
    return {
      'og:image': `${IMAGE_BASE_URL}/w1280${backdrop}`,
      'og:image:width': '1280',
      'og:image:height': '720',
    }
  }
  if (poster) {
    return {
      'og:image': `${IMAGE_BASE_URL}/w500${poster}`,
      'og:image:width': '500',
      'og:image:height': '750',
      'twitter:card': 'summary',
    }
  }
  return {}
}

function setMetaTag(html: string, [name, content]: [string, string]): string {
  const attribute = name.startsWith('og:') ? 'property' : 'name'
  const current = new RegExp(`\\s*<meta\\s+${attribute}="${name}"[^>]*>`)
  const tag = `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />`
  return html.replace(current, '').replace('</head>', () => `${tag}</head>`)
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (character) => HTML_ENTITIES[character])
}
