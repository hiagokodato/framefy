import { readFileSync } from 'node:fs'

import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET, HEAD } from '../../api/movie-page.ts'

vi.mock('node:fs', async (importOriginal) => {
  const fs = await importOriginal<typeof import('node:fs')>()
  const readFileSync = (file: string) =>
    fs.readFileSync(file === 'dist/index.html' ? 'index.html' : file, 'utf8')
  return { ...fs, readFileSync }
})

const sitePage = readFileSync('index.html', 'utf8')
const fetchTmdb = vi.fn<typeof fetch>()

const fightClub = {
  title: 'Clube da Luta',
  overview: 'Um homem deprimido que sofre de insônia conhece um estranho vendedor.',
  release_date: '1999-10-15',
  backdrop_path: '/backdrop.jpg',
  poster_path: '/poster.jpg',
}

const respondWith = (movie: object) => fetchTmdb.mockResolvedValue(Response.json(movie))

async function openMoviePage(id = '550') {
  const response = await GET(new Request(`https://framefy.example/api/movie-page?id=${id}`))
  return { response, html: await response.text() }
}

const readTitle = (html: string) => html.match(/<title>(.*)<\/title>/)?.[1]

const readMetaTags = (html: string) =>
  [...html.matchAll(/<meta\s+(?:name|property)="([^"]+)"\s+content="([^"]*)"/g)]
    .map(([, name, content]) => ({ name, content }))
    .filter(({ name }) => /^(og:|twitter:|description$)/.test(name))

const readMetaTag = (html: string, name: string) =>
  readMetaTags(html).find((tag) => tag.name === name)?.content

beforeEach(() => {
  vi.stubEnv('TMDB_READ_TOKEN', 'read-token')
  vi.stubEnv('TMDB_API_KEY', '')
  vi.stubGlobal('fetch', fetchTmdb)
  respondWith(fightClub)
})

describe('GET /api/movie-page', () => {
  it('describes the movie to whoever previews its link', async () => {
    const { response, html } = await openMoviePage()

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('text/html; charset=utf-8')
    expect(readTitle(html)).toBe('Clube da Luta (1999) | Framefy')
    expect(Object.fromEntries(readMetaTags(html).map((tag) => [tag.name, tag.content]))).toEqual({
      description: fightClub.overview,
      'og:site_name': 'Framefy',
      'og:locale': 'pt_BR',
      'og:type': 'video.movie',
      'og:url': 'https://framefy.example/movie/550',
      'og:title': 'Clube da Luta (1999)',
      'og:description': fightClub.overview,
      'og:image': 'https://image.tmdb.org/t/p/w1280/backdrop.jpg',
      'og:image:width': '1280',
      'og:image:height': '720',
      'twitter:card': 'summary_large_image',
    })
  })

  it('asks TMDB for the movie in Portuguese', async () => {
    await openMoviePage()

    expect(String(fetchTmdb.mock.lastCall?.[0])).toBe(
      'https://api.themoviedb.org/3/movie/550?language=pt-BR',
    )
  })

  it('replaces the tags of the site instead of repeating them', async () => {
    const { html } = await openMoviePage()
    const names = readMetaTags(html).map((tag) => tag.name)

    expect(names).toHaveLength(new Set(names).size)
    expect(html.match(/<title>/g)).toHaveLength(1)
  })

  it('still opens the site, in case a person gets this page', async () => {
    const { html } = await openMoviePage()
    const body = sitePage.slice(sitePage.indexOf('</head>'))

    expect(html.endsWith(body)).toBe(true)
    expect(body).toContain('<div id="root"></div>')
    expect(body).toContain('<script type="module"')
  })

  it('shows the poster of a movie without a backdrop', async () => {
    respondWith({ ...fightClub, backdrop_path: null })
    const { html } = await openMoviePage()

    expect(readMetaTag(html, 'og:image')).toBe('https://image.tmdb.org/t/p/w500/poster.jpg')
    expect(readMetaTag(html, 'og:image:width')).toBe('500')
    expect(readMetaTag(html, 'og:image:height')).toBe('750')
    expect(readMetaTag(html, 'twitter:card')).toBe('summary')
  })

  it('keeps the image and the description of the site for a movie that has none', async () => {
    respondWith({ ...fightClub, overview: '', backdrop_path: null, poster_path: null })
    const { html } = await openMoviePage()

    expect(readMetaTag(html, 'og:title')).toBe('Clube da Luta (1999)')
    for (const name of ['og:image', 'og:image:width', 'og:description', 'description']) {
      expect(readMetaTag(html, name)).toBe(readMetaTag(sitePage, name))
    }
  })

  it('leaves the year out when the release date is unknown', async () => {
    respondWith({ ...fightClub, release_date: '' })
    const { html } = await openMoviePage()

    expect(readTitle(html)).toBe('Clube da Luta | Framefy')
    expect(readMetaTag(html, 'og:title')).toBe('Clube da Luta')
  })

  it('writes the texts of TMDB as text, never as HTML', async () => {
    respondWith({
      ...fightClub,
      title: '"></title><script>alert(1)</script>',
      overview: 'Tom & Jerry por $& $1 $\' "hoje"',
    })
    const { html } = await openMoviePage()

    expect(html).not.toContain('<script>alert')
    expect(readTitle(html)).toBe(
      '&quot;&gt;&lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt; (1999) | Framefy',
    )
    expect(readMetaTag(html, 'og:description')).toBe(
      "Tom &amp; Jerry por $&amp; $1 $' &quot;hoje&quot;",
    )
  })

  it.each([
    [
      'the movie does not exist',
      () => fetchTmdb.mockResolvedValue(new Response('{}', { status: 404 })),
    ],
    ['TMDB cannot be reached', () => fetchTmdb.mockRejectedValue(new TypeError('fetch failed'))],
    ['TMDB answers something else', () => fetchTmdb.mockResolvedValue(new Response('<html>'))],
    ['the site has no TMDB secret', () => vi.stubEnv('TMDB_READ_TOKEN', '')],
  ])('answers with the page of the site when %s', async (_, breakTmdb) => {
    breakTmdb()
    const { response, html } = await openMoviePage()

    expect(response.status).toBe(200)
    expect(html).toBe(sitePage)
  })

  it.each(['', 'abc', '550/videos', '../account'])(
    'answers with the page of the site for the id "%s"',
    async (id) => {
      fetchTmdb.mockResolvedValue(new Response('{}', { status: 404 }))
      const { html } = await openMoviePage(id)

      expect(html).toBe(sitePage)
    },
  )

  it('answers HEAD requests too', () => {
    expect(HEAD).toBe(GET)
  })
})
