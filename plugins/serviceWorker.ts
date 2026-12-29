import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import type { Plugin } from 'vite'

const OUTPUT_FILE = 'sw.js'
const LINK_PREVIEW_IMAGE = 'og-image.jpg'

const isPrecached = (file: string) =>
  file !== LINK_PREVIEW_IMAGE && (!/\.woff2?$/.test(file) || /-latin-(?!ext-)/.test(file))

export function serviceWorker(templatePath: string): Plugin {
  let outDir = ''

  return {
    name: 'framefy:service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    writeBundle() {
      const files = listFiles(outDir).filter(
        (file) =>
          file !== OUTPUT_FILE && !file.endsWith('.map') && !path.basename(file).startsWith('.'),
      )
      const hash = createHash('sha256')
      for (const file of files) hash.update(file).update(readFileSync(path.join(outDir, file)))

      const source = readFileSync(templatePath, 'utf8')
        .replace("'__SW_VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 16)))
        .replace(
          '__SW_PRECACHE__',
          JSON.stringify(files.filter(isPrecached).map((file) => `/${file}`)),
        )
      if (source.includes('__SW_')) {
        throw new Error(`${templatePath}: a service worker placeholder was not replaced`)
      }
      writeFileSync(path.join(outDir, OUTPUT_FILE), source)
    },
  }
}

function listFiles(dir: string, prefix = ''): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    return entry.isDirectory() ? listFiles(path.join(dir, entry.name), relative) : [relative]
  })
}
