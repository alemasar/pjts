import { relative, resolve } from 'node:path'
import { normalizePath } from 'vite'
import type { Plugin } from 'vite'
import { getRoutePath } from '../router/routes.ts'

export function cat(): Plugin {
  let clientDir: string

  return {
    name: 'cat:pages',
    enforce: 'pre',
    configResolved(config) {
      clientDir = resolve(config.root, 'src/client')
    },
    transform(html, id) {
      const [filename, query] = id.split('?', 2)
      if (!filename.endsWith('.cat')) return null
      const params = new URLSearchParams(query)
      if (params.has('raw') || params.has('url')) return null
      const file = normalizePath(relative(clientDir, filename))
      if (file.startsWith('../') || file === '..') return null
      const path = getRoutePath(`/src/client/${file}`)
      return {
        code: `export const path = ${JSON.stringify(path)};\nexport const html = ${JSON.stringify(html)};\nexport default { path, html };\n`,
        map: null,
      }
    },
  }
}
