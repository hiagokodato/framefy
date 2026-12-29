import { describe, expect, it, vi } from 'vitest'

import { canShareFile, shareFile } from '@/features/recap/lib/shareFile'

const file = new File(['imagem'], 'framefy-2026.jpg', { type: 'image/jpeg' })

describe('canShareFile', () => {
  it('asks the browser about the file itself', () => {
    const canShare = vi.fn(({ files }: ShareData) => files?.[0] === file)
    vi.stubGlobal('navigator', { canShare })

    expect(canShareFile(file)).toBe(true)
    expect(canShareFile(new File([], 'outro.exe'))).toBe(false)
  })

  it('is false in a browser without the share menu', () => {
    vi.stubGlobal('navigator', {})

    expect(canShareFile(file)).toBe(false)
  })
})

describe('shareFile', () => {
  it('opens the share menu with the file', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { share })

    await expect(shareFile(file)).resolves.toBe('shared')
    expect(share).toHaveBeenCalledWith({ files: [file] })
  })

  it.each([
    ['cancelled', new DOMException('Closed', 'AbortError')],
    ['failed', new DOMException('Blocked', 'NotAllowedError')],
    ['failed', new TypeError('Files are not supported')],
  ])('ends as %s after "%s"', async (result, error) => {
    vi.stubGlobal('navigator', { share: () => Promise.reject(error) })

    await expect(shareFile(file)).resolves.toBe(result)
  })
})
