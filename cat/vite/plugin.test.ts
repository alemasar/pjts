import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { cat } from './index.ts'

test('Vite transforma els .cat en mòduls amb ruta i HTML', async () => {
  const server = await createServer({
    configFile: false,
    plugins: [cat()],
    server: { middlewareMode: true, watch: null, ws: false },
    appType: 'custom',
  })
  try {
    const page = await server.ssrLoadModule('/src/client/usuaris/[id].cat')
    assert.equal(page.default.path, '/usuaris/:id')
    assert.ok(page.default.html.includes('data-user-id'))
    assert.equal(page.path, page.default.path)
    assert.equal(page.html, page.default.html)
    const root = await server.ssrLoadModule('/src/client/index.cat')
    assert.equal(root.default.path, '/')
    const raw = await server.ssrLoadModule('/src/client/index.cat?raw')
    assert.equal(raw.default, root.html)
    const transformed = await server.transformRequest('/cat/router/index.ts')
    assert.ok(transformed?.code.includes('/src/client/usuaris/[id].cat'))
    assert.ok(!transformed?.code.includes('?raw'))
  } finally {
    await server.close()
  }
})

test('el codi generat conserva HTML amb cometes, backticks i interpolacions', async () => {
  const plugin = cat()
  const configResolved = plugin.configResolved
  const transform = plugin.transform
  assert.equal(typeof configResolved, 'function')
  assert.equal(typeof transform, 'function')
  // Exercise the real plugin hooks with a minimal Vite configuration context.
  if (typeof configResolved !== 'function' || typeof transform !== 'function')
    return
  await Reflect.apply(configResolved, {}, [{ root: process.cwd() }])
  const html = '<p>"CAT" `text` ${value} \\</p>\n'
  const output = await Reflect.apply(transform, {}, [
    html,
    resolve('src/client/quotes.cat'),
  ])
  const module = await import(
    'data:text/javascript;base64,' + Buffer.from(output.code).toString('base64')
  )
  assert.equal(module.default.html, html)
  assert.equal(module.default.path, '/quotes')
  assert.equal(
    await Reflect.apply(transform, {}, ['text', resolve('src/client/main.ts')]),
    null,
  )
})
