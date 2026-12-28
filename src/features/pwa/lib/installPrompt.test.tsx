// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { captureInstallPrompt, useInstallPrompt } from '@/features/pwa/lib/installPrompt'

// Tells React that updates in these tests happen inside act().
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

function InstallButton() {
  const { canInstall, installed, install } = useInstallPrompt()

  if (installed) return <p>Instalado</p>
  return (
    <button type="button" disabled={!canInstall} onClick={() => void install()}>
      Instalar
    </button>
  )
}

let container: HTMLElement
let root: Root

beforeEach(() => {
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

describe('useInstallPrompt', () => {
  it('offers the install once the browser allows it, only once, until the app is installed', () => {
    captureInstallPrompt()
    act(() => root.render(<InstallButton />))
    const button = () => container.querySelector('button')

    expect(button()?.disabled).toBe(true)

    const prompt = vi.fn().mockResolvedValue(undefined)
    act(() => {
      window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt }))
    })
    expect(button()?.disabled).toBe(false)

    act(() => button()?.click())
    expect(prompt).toHaveBeenCalledOnce()
    expect(button()?.disabled).toBe(true)

    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })
    expect(container.textContent).toBe('Instalado')
  })
})
