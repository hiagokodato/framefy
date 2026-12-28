declare const process: { env: Record<string, string | undefined> }

const TMDB_BASE = 'https://api.themoviedb.org/3'
// Only the TMDB endpoints the app calls, so the proxy cannot be used as an open TMDB API.
const ALLOWED_PATHS = [
  /^discover\/movie$/,
  /^search\/movie$/,
  /^genre\/movie\/list$/,
  /^watch\/providers\/movie$/,
  /^movie\/now_playing$/,
  /^trending\/movie\/(day|week)$/,
  /^movie\/\d{1,10}(\/videos)?$/,
]
const OWN_PARAMS = ['api_key', 'path']

export async function GET(request: Request): Promise<Response> {
  const readToken = process.env.TMDB_READ_TOKEN?.trim()
  const apiKey = process.env.TMDB_API_KEY?.trim()
  if (!readToken && !apiKey) {
    return Response.json({ status_message: 'TMDB não configurado no servidor.' }, { status: 500 })
  }

  const url = new URL(request.url)
  const path = (
    url.pathname.replace(/^\/api\/tmdb\/?/, '') ||
    (url.searchParams.get('path') ?? '')
  ).replace(/^\/+|\/+$/g, '')
  if (!ALLOWED_PATHS.some((pattern) => pattern.test(path))) {
    return Response.json({ status_message: 'Caminho não permitido.' }, { status: 403 })
  }

  const target = new URL(`${TMDB_BASE}/${path}`)
  url.searchParams.forEach((value, key) => {
    if (!OWN_PARAMS.includes(key)) target.searchParams.set(key, value)
  })
  if (!readToken && apiKey) target.searchParams.set('api_key', apiKey)

  const upstream = await fetch(target, {
    headers: {
      Accept: 'application/json',
      ...(readToken ? { Authorization: `Bearer ${readToken}` } : {}),
    },
  })

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('Content-Type') ?? 'application/json',
      'Cache-Control': upstream.ok
        ? 'public, s-maxage=600, stale-while-revalidate=3600'
        : 'no-store',
    },
  })
}
