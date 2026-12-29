import { useSyncExternalStore } from 'react'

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
    setState({ ...state, promptEvent: null })
    await promptEvent.prompt()
  }

  return { canInstall: promptEvent !== null, installed, install }
}
