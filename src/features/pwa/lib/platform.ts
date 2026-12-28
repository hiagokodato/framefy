// True inside the installed app, false in a browser tab.
export function isRunningInstalled(): boolean {
  const { standalone } = navigator as Navigator & { standalone?: boolean }
  return window.matchMedia('(display-mode: standalone)').matches || standalone === true
}

// iPhone and iPad have no install button: the app is added from the Share menu. iPadOS reports
// itself as a Mac, so a touch screen tells them apart.
export function isAppleMobile(): boolean {
  const { userAgent, maxTouchPoints } = navigator
  return /iPad|iPhone|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)
}
