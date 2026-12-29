export function isRunningInstalled(): boolean {
  const { standalone } = navigator as Navigator & { standalone?: boolean }
  return window.matchMedia('(display-mode: standalone)').matches || standalone === true
}

export function isAppleMobile(): boolean {
  const { userAgent, maxTouchPoints } = navigator
  return /iPad|iPhone|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)
}

export function lacksSystemBackButton(): boolean {
  return isAppleMobile() && isRunningInstalled()
}
