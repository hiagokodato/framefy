// The tests of api/ live here because Vercel deploys every file in api/ as a function.
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '../../api/tmdb.ts'

const fetchTmdb = vi.fn<typeof fetch>()

const request = (path: string) => GET(new Request(`https://framefy.example${path}`))

// The address and the headers of the last request sent to TMDB.
const sentUrl = () => new URL(String(fetchTmdb.mock.lastCall?.[0]))
const sentHeaders = () => new Headers(fetchTmdb.mock.lastCall?.[1]?.headers)

beforeEach(() => {
  vi.stubEnv('TMDB_READ_TOKEN', 'read-token')
  vi.stubEnv('TMDB_API_KEY', '')
  vi.stubGlobal('fetch', fetchTmdb)
  fetchTmdb.mockImplementation(async () => Response.json({ results: [] }))
})

describe('GET /api/tmdb', () => {
  it('passes an allowed request on to TMDB with the read token', async () => {
    const response = await request('/api/tmdb/discover/movie?with_genres=28&page=2')

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ results: [] })
    expect(sentUrl().href).toBe('https://api.themoviedb.org/3/discover/movie?with_genres=28&page=2')
    expect(sentHeaders().get('Authorization')).toBe('Bearer read-token')
  })

  // Every path the services in src/services/tmdb ask for.
  it.each([
    'discover/movie',
    'search/movie',
    'genre/movie/list',
    'watch/providers/movie',
    'movie/now_playing',
    'trending/movie/day',
    'trending/movie/week',
    'movie/550',
    'movie/550/videos',
  ])('allows %s', async (path) => {
    const response = await request(`/api/tmdb/${path}`)

    expect(response.status).toBe(200)
    expect(sentUrl().pathname).toBe(`/3/${path}`)
  })

  // The site's token must not open the rest of the TMDB API to anyone who finds the proxy.
  it.each([
    'account',
    'authentication/token/new',
    'movie/550/account_states',
    'movie/latest',
    'movie/12345678901',
    'tv/1399',
    'trending/tv/day',
    'list/1',
    'movie/550/../../account',
    'movie/%2e%2e/account',
    'movie%2F550',
    '',
  ])('refuses the path "%s" without calling TMDB', async (path) => {
    const response = await request(`/api/tmdb/${path}`)

    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({ status_message: 'Caminho não permitido.' })
    expect(fetchTmdb).not.toHaveBeenCalled()
  })

  it('reads the path from the path parameter, as Vercel rewrites /api/tmdb/:path', async () => {
    await request('/api/tmdb?path=movie/550&append_to_response=videos')

    expect(sentUrl().href).toBe('https://api.themoviedb.org/3/movie/550?append_to_response=videos')
  })

  it('checks the path parameter against the same list', async () => {
    const response = await request('/api/tmdb?path=account')

    expect(response.status).toBe(403)
    expect(fetchTmdb).not.toHaveBeenCalled()
  })

  it('does not pass on an API key sent by the caller', async () => {
    await request('/api/tmdb/discover/movie?api_key=someone-else&page=1')

    expect(sentUrl().searchParams.has('api_key')).toBe(false)
    expect(sentUrl().searchParams.get('page')).toBe('1')
  })

  it('sends the API key in the address when there is no read token', async () => {
    vi.stubEnv('TMDB_READ_TOKEN', '')
    vi.stubEnv('TMDB_API_KEY', 'api-key')

    await request('/api/tmdb/discover/movie?api_key=someone-else')

    expect(sentUrl().searchParams.getAll('api_key')).toEqual(['api-key'])
    expect(sentHeaders().has('Authorization')).toBe(false)
  })

  it('ignores spaces around the secrets', async () => {
    vi.stubEnv('TMDB_READ_TOKEN', ' read-token \n')

    await request('/api/tmdb/discover/movie')

    expect(sentHeaders().get('Authorization')).toBe('Bearer read-token')
  })

  it('answers 500 without calling TMDB when no secret is set', async () => {
    vi.stubEnv('TMDB_READ_TOKEN', '')

    const response = await request('/api/tmdb/discover/movie')

    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({ status_message: 'TMDB não configurado no servidor.' })
    expect(fetchTmdb).not.toHaveBeenCalled()
  })

  it('lets the CDN keep successful answers for 10 minutes', async () => {
    const response = await request('/api/tmdb/genre/movie/list')

    expect(response.headers.get('Cache-Control')).toBe(
      'public, s-maxage=600, stale-while-revalidate=3600',
    )
    expect(response.headers.get('Content-Type')).toBe('application/json')
  })

  it('passes TMDB errors on, without letting the CDN keep them', async () => {
    fetchTmdb.mockResolvedValueOnce(
      Response.json({ status_message: 'The resource could not be found.' }, { status: 404 }),
    )

    const response = await request('/api/tmdb/movie/550')

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ status_message: 'The resource could not be found.' })
    expect(response.headers.get('Cache-Control')).toBe('no-store')
  })

  it('answers as JSON when TMDB does not say what it sent', async () => {
    fetchTmdb.mockResolvedValueOnce(new Response(new TextEncoder().encode('{}')))

    const response = await request('/api/tmdb/discover/movie')

    expect(response.headers.get('Content-Type')).toBe('application/json')
  })
})
