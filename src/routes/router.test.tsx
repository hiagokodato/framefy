// @vitest-environment jsdom
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { RootErrorPage } from '@/pages/errors/RootErrorPage'
import { routes } from '@/routes/router'
import { tmdbClient } from '@/services/tmdb/client'
import { movie } from '@/test/fixtures'
import { advanceTime, render, renderRoutes, stubResizeObserver } from '@/test/render'

vi.mock('@/services/tmdb/client', () => ({ tmdbClient: { get: vi.fn() } }))

const TITLES: Record<string, string> = {
  '/': 'Framefy',
  '/search': 'Buscar | Framefy',
  '/explore': 'Explorar | Framefy',
  '/mood': 'Humor: Animado | Framefy',
  '/roulette': 'Roleta | Framefy',
  '/favorites': 'Favoritos | Framefy',
  '/watchlist': 'Minha lista | Framefy',
  '/diary': 'Diário | Framefy',
  '/data': 'Seus dados | Framefy',
  '/movie/:id': 'Filme 550 (2024) | Framefy',
  '*': 'Página não encontrada | Framefy',
}

const paths = routes.flatMap((route) => route.children ?? []).map((route) => route.path ?? '')

const movieDetails = {
  ...movie(550),
  genres: [],
  runtime: 139,
  tagline: null,
  videos: { results: [] },
  credits: { cast: [], crew: [] },
  recommendations: { results: [] },
}

async function open(url: string) {
  await renderRoutes(routes, [url])
  await act(() => vi.dynamicImportSettled())
  await advanceTime(100)
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))
  vi.stubGlobal('scrollTo', () => {})
  stubResizeObserver()
  vi.mocked(tmdbClient.get).mockImplementation((path) =>
    path === '/movie/550' ? Promise.resolve({ data: movieDetails }) : new Promise(() => {}),
  )
})

afterEach(() => {
  vi.useRealTimers()
})

describe('browser tab title', () => {
  it.each(paths)('names the page of the route "%s"', async (path) => {
    await open(path.replace(':id', '550').replace('*', '/nao-existe'))

    expect(document.title).toBe(TITLES[path])
  })

  it.each([
    ['/search?q=matrix', 'Busca: matrix | Framefy'],
    ['/explore?tab=upcoming', 'Em breve | Framefy'],
    ['/mood?mood=scary', 'Humor: Tensão | Framefy'],
    ['/favorites?tab=recommended', 'Recomendados | Framefy'],
    ['/diary?tab=recap', 'Retrospectiva | Framefy'],
    ['/movie/abc', 'Filme não encontrado | Framefy'],
  ])('says what is open in %s', async (url, title) => {
    await open(url)

    expect(document.title).toBe(title)
  })

  it('does not keep the title of the last page while a movie loads', async () => {
    document.title = 'Explorar | Framefy'
    await open('/movie/13')

    expect(document.title).toBe('Framefy')
  })

  it('names the error page', async () => {
    await render(<RootErrorPage />)

    expect(document.title).toBe('Algo deu errado | Framefy')
  })
})
