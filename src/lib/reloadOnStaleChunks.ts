const RELOAD_KEY = 'framefy.stale-reload'
const RETRY_WINDOW_MS = 10_000

// After a new deploy, a tab that was already open asks for page files the deploy removed.
// Reloading picks up the new deploy. The time window stops a reload loop if a file is really gone:
// a second failure within it is left to the error page.
export function reloadOnStaleChunks() {
  window.addEventListener('vite:preloadError', () => {
    try {
      const lastReload = Number(sessionStorage.getItem(RELOAD_KEY))
      if (Date.now() - lastReload < RETRY_WINDOW_MS) return
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
    } catch {
      return
    }

    window.location.reload()
  })
}
