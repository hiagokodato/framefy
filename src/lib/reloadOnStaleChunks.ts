const RELOAD_KEY = 'framefy.stale-reload'
const RETRY_WINDOW_MS = 10_000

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
