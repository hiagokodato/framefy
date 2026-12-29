// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { reloadOnStaleChunks } from '@/lib/reloadOnStaleChunks'

const reload = vi.fn()

const failToLoadCode = () => window.dispatchEvent(new Event('vite:preloadError'))

const START = new Date(2026, 11, 28, 15, 0, 0).getTime()

beforeAll(() => {
  reloadOnStaleChunks()
})

beforeEach(() => {
  sessionStorage.clear()
  vi.stubGlobal('location', { ...window.location, reload })
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(START)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('reloadOnStaleChunks', () => {
  it('reloads the page to get the new files', () => {
    failToLoadCode()

    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('does not reload again within 10 seconds, so a broken deploy cannot reload forever', () => {
    failToLoadCode()
    vi.setSystemTime(START + 9_999)
    failToLoadCode()

    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('reloads again once 10 seconds have passed', () => {
    failToLoadCode()
    vi.setSystemTime(START + 10_000)
    failToLoadCode()

    expect(reload).toHaveBeenCalledTimes(2)
  })

  it('does not reload when it cannot remember the last reload', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Bloqueado', 'SecurityError')
    })

    failToLoadCode()

    expect(reload).not.toHaveBeenCalled()
  })
})
