// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'

import {
  isAppleMobile,
  isRunningInstalled,
  lacksSystemBackButton,
} from '@/features/pwa/lib/platform'

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'
const IPAD =
  'Mozilla/5.0 (iPad; CPU OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'
const MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15'
const ANDROID =
  'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
const WINDOWS =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

describe('isAppleMobile', () => {
  it.each([
    { device: 'an iPhone', userAgent: IPHONE, maxTouchPoints: 5, expected: true },
    { device: 'an iPad', userAgent: IPAD, maxTouchPoints: 5, expected: true },
    { device: 'an iPad that says it is a Mac', userAgent: MAC, maxTouchPoints: 5, expected: true },
    { device: 'a Mac', userAgent: MAC, maxTouchPoints: 0, expected: false },
    { device: 'an Android phone', userAgent: ANDROID, maxTouchPoints: 5, expected: false },
    { device: 'a Windows computer', userAgent: WINDOWS, maxTouchPoints: 0, expected: false },
  ])('is $expected on $device', ({ userAgent, maxTouchPoints, expected }) => {
    vi.stubGlobal('navigator', { userAgent, maxTouchPoints })

    expect(isAppleMobile()).toBe(expected)
  })
})

describe('isRunningInstalled', () => {
  const stubDisplayMode = (standalone: boolean) =>
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: standalone && query === '(display-mode: standalone)',
      media: query,
    }))

  it('is true in the installed app', () => {
    stubDisplayMode(true)
    vi.stubGlobal('navigator', {})

    expect(isRunningInstalled()).toBe(true)
  })

  it('is true in the app added to the Home Screen of an iPhone', () => {
    stubDisplayMode(false)
    vi.stubGlobal('navigator', { standalone: true })

    expect(isRunningInstalled()).toBe(true)
  })

  it('is false in a browser tab', () => {
    stubDisplayMode(false)
    vi.stubGlobal('navigator', { standalone: false })

    expect(isRunningInstalled()).toBe(false)
  })
})

describe('lacksSystemBackButton', () => {
  it.each([
    { place: 'the app of an iPhone', userAgent: IPHONE, installed: true, expected: true },
    { place: 'the app of an iPad', userAgent: MAC, installed: true, expected: true },
    { place: 'Safari on an iPhone', userAgent: IPHONE, installed: false, expected: false },
    { place: 'the app of an Android phone', userAgent: ANDROID, installed: true, expected: false },
  ])('is $expected in $place', ({ userAgent, installed, expected }) => {
    vi.stubGlobal('matchMedia', () => ({ matches: installed }))
    vi.stubGlobal('navigator', { userAgent, maxTouchPoints: 5 })

    expect(lacksSystemBackButton()).toBe(expected)
  })
})
