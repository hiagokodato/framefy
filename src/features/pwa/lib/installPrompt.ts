import { useSyncExternalStore } from 'react'

// Chrome and Edge only, so it is not in the DOM types.
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
}

type InstallState = {
  promptEvent: BeforeInstallPromptEvent | null
  installed: boolean
}

let state: InstallState = { promptEvent: null, installed: false }
const listeners = new Set<() => void>()

function setState(next: InstallState) {
  state = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// The browser announces that the site can be installed once, often before React renders, so the
// event is caught at startup and kept for the install button. The browser's own install offer is
// left in place, for people who never open the Seus dados page.
export function captureInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    setState({ ...state, promptEvent: event as BeforeInstallPromptEvent })
  })
  window.addEventListener('appinstalled', () => setState({ promptEvent: null, installed: true }))
}

export function useInstallPrompt() {
  const { promptEvent, installed } = useSyncExternalStore(subscribe, () => state)

  const install = async () => {
    if (!promptEvent) return
    // A prompt can be shown only once.
    setState({ ...state, promptEvent: null })
    await promptEvent.prompt()
  }

  return { canInstall: promptEvent !== null, installed, install }
}
