import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { build as viteBuild, type ResolvedConfig } from 'vite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { serviceWorker } from '../../plugins/serviceWorker.ts'

const TEMPLATE = "const VERSION = '__SW_VERSION__'\nconst PRECACHE = __SW_PRECACHE__\n"

let root: string

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'framefy-sw-'))
})

afterEach(() => {
  rmSync(root, { recursive: true, force: true })
})

function writeFiles(files: Record<string, string>) {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
    writeFileSync(path.join(root, file), content)
  }
}

function build(template = TEMPLATE) {
  writeFiles({ 'src/service-worker.js': template })
  const plugin = serviceWorker(path.join(root, 'src/service-worker.js'))
  const config = { root, build: { outDir: 'dist' } } as ResolvedConfig
  ;(plugin.configResolved as (config: ResolvedConfig) => void)(config)
  ;(plugin.writeBundle as () => void)()

  const source = readFileSync(path.join(root, 'dist/sw.js'), 'utf8')
  return {
    version: source.match(/const VERSION = "([0-9a-f]+)"/)?.[1],
    precache: (JSON.parse(source.match(/const PRECACHE = (.*)/)?.[1] ?? 'null') as string[]).sort(),
  }
}

describe('serviceWorker plugin', () => {
  it('only runs on builds', () => {
    expect(serviceWorker('template.js').apply).toBe('build')
  })

  it('lists every built file to keep for offline use', () => {
    writeFiles({
      'dist/index.html': '<!doctype html>',
      'dist/assets/index-abc.js': 'js',
      'dist/assets/index-abc.css': 'css',
      'dist/manifest.webmanifest': '{}',
      'dist/icons/icon-192.png': 'png',
    })

    expect(build().precache).toEqual([
      '/assets/index-abc.css',
      '/assets/index-abc.js',
      '/icons/icon-192.png',
      '/index.html',
      '/manifest.webmanifest',
    ])
  })

  it('leaves out source maps, hidden files and the worker itself', () => {
    writeFiles({
      'dist/index.html': '<!doctype html>',
      'dist/assets/index-abc.js.map': '{}',
      'dist/.DS_Store': '',
      'dist/sw.js': 'old worker',
    })

    expect(build().precache).toEqual(['/index.html'])
  })

  it('keeps only the Latin fonts, which cover Portuguese', () => {
    writeFiles({
      'dist/assets/archivo-latin-wdth-normal-DY7AcnAa.woff2': 'font',
      'dist/assets/archivo-latin-ext-wdth-normal-7khWdh9v.woff2': 'font',
      'dist/assets/archivo-vietnamese-wdth-normal-rJmnGBSt.woff2': 'font',
      'dist/assets/archivo-latin-wdth-normal-Old.woff': 'font',
    })

    expect(build().precache).toEqual([
      '/assets/archivo-latin-wdth-normal-DY7AcnAa.woff2',
      '/assets/archivo-latin-wdth-normal-Old.woff',
    ])
  })

  it('leaves out the image of link previews, which visitors never see', () => {
    writeFiles({ 'dist/index.html': '<!doctype html>', 'dist/og-image.jpg': 'jpg' })

    expect(build().precache).toEqual(['/index.html'])
  })

  it('gives the worker a new version whenever a built file changes', () => {
    writeFiles({ 'dist/index.html': 'version 1', 'dist/assets/app.js': 'code' })
    const first = build().version

    expect(build().version).toBe(first)

    writeFiles({ 'dist/index.html': 'version 2' })
    const changed = build().version

    rmSync(path.join(root, 'dist/assets/app.js'))
    writeFiles({ 'dist/assets/app-renamed.js': 'code' })
    const renamed = build().version

    expect(first).toMatch(/^[0-9a-f]{16}$/)
    expect(new Set([first, changed, renamed]).size).toBe(3)
  })

  it('leaves the error of a build that fails as it is', async () => {
    const templatePath = 'src/service-worker.js'
    writeFiles({
      [templatePath]: TEMPLATE,
      'index.html': '<script type="module" src="/main.js"></script>',
      'main.js': "import './missing.js'",
    })

    await expect(
      viteBuild({
        root,
        configFile: false,
        logLevel: 'silent',
        plugins: [serviceWorker(path.join(root, templatePath))],
      }),
    ).rejects.toThrow('missing.js')
  })

  it('fails the build when the template has a placeholder it does not fill', () => {
    writeFiles({ 'dist/index.html': '' })

    expect(() => build(`${TEMPLATE}const EXTRA = __SW_EXTRA__\n`)).toThrow(
      'a service worker placeholder was not replaced',
    )
    expect(() => build(TEMPLATE.replace("'__SW_VERSION__'", '"__SW_VERSION__"'))).toThrow(
      'a service worker placeholder was not replaced',
    )
  })
})
