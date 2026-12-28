// Registers the worker that lets the installed app open offline (src/service-worker.js).
// Production only: the dev server has no sw.js.
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Without the worker the site still works online, so there is nothing to tell the user.
    })
  })
}
