// Applies the saved theme before the first paint, so the page does not flash.
;(function () {
  try {
    var root = document.documentElement
    var preference = 'system'
    var stored = localStorage.getItem('framefy.theme')
    if (stored) {
      var state = JSON.parse(stored).state
      preference = state.preference || state.mode || 'system'
    }
    var mode =
      preference === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : preference
    root.classList.add(mode)
  } catch (_) {
    document.documentElement.classList.add(
      window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    )
  }
})()
