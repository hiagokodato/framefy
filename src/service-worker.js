// Service worker of the installed app. This file is a template: at build time
// plugins/serviceWorker.ts fills in the version and the list of built files, and writes dist/sw.js.

const VERSION = '__SW_VERSION__'
const PRECACHE_URLS = __SW_PRECACHE__
const CACHE_NAME = `framefy-${VERSION}`

// Saves every file of this version, then takes over at once. Pages that are already open keep the
// code they loaded. If one of them asks for a file this version no longer has, it gets a 404 and
// reloads into the new version (src/lib/reloadOnStaleChunks.ts).
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: 'reload' }))),
      )
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('framefy-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  // TMDB images, YouTube and the TMDB proxy go to the network as if there were no worker.
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  // Pages: the network first, so a new deploy shows at once; the saved copy when offline.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/index.html')))
    return
  }

  // Other files: the copy saved with this version. Their contents are part of the version, so a
  // changed file means a new version.
  event.respondWith(caches.match(request).then((cached) => cached ?? fetchAndSave(request)))
})

// Files left out of the precache, such as rarely used font subsets, are saved on first use.
function fetchAndSave(request) {
  return fetch(request).then((response) => {
    if (response.ok && new URL(request.url).pathname.startsWith('/assets/')) {
      const copy = response.clone()
      void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
    }
    return response
  })
}
