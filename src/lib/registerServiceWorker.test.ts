// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'

import { registerServiceWorker } from '@/lib/registerServiceWorker'

// Keeps the load listeners instead of adding them to the window, so no test sees another's.
function catchPageLoad() {
  const listeners: EventListener[] = []
  vi.spyOn(window, 'addEventListener').mockImplementation((type, listener) => {
    if (type === 'load') listeners.push(listener as EventListener)
  })
  return () => listeners.forEach((listener) => listener(new Event('load')))
}

function stubServiceWorker(register = vi.fn().mockResolvedValue({})) {
  vi.stubGlobal('navigator', { serviceWorker: { register } })
  return register
}

describe('registerServiceWorker', () => {
  it('registers the worker once the page has loaded, in production', () => {
    vi.stubEnv('PROD', true)
    const register = stubServiceWorker()
    const loadPage = catchPageLoad()

    registerServiceWorker()
    expect(register).not.toHaveBeenCalled()

    loadPage()
    expect(register).toHaveBeenCalledWith('/sw.js')
  })

  it('does nothing on the dev server, which has no worker', () => {
    vi.stubEnv('PROD', false)
    const register = stubServiceWorker()
    const loadPage = catchPageLoad()

    registerServiceWorker()
    loadPage()

    expect(register).not.toHaveBeenCalled()
  })

  it('does nothing in browsers without service workers', () => {
    vi.stubEnv('PROD', true)
    vi.stubGlobal('navigator', {})
    const loadPage = catchPageLoad()

    registerServiceWorker()

    expect(loadPage).not.toThrow()
  })

  it('keeps quiet when the browser refuses the worker', async () => {
    vi.stubEnv('PROD', true)
    const register = stubServiceWorker(vi.fn().mockRejectedValue(new Error('Recusado')))
    const loadPage = catchPageLoad()

    registerServiceWorker()
    loadPage()
    await new Promise((resolve) => setTimeout(resolve, 0))

    // Vitest fails the run when a rejection is left unhandled.
    expect(register).toHaveBeenCalledOnce()
  })
})
