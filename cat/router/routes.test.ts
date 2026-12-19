import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  createRoutes as buildRoutes,
  getRoutePath,
  matchRoute,
} from './routes.ts'

const load = '<h1>Test</h1>'
const createRoutes = (files: Record<string, string>) =>
  buildRoutes(
    Object.fromEntries(
      Object.entries(files).map(([file, html]) => [
        file,
        { path: getRoutePath(file), html },
      ]),
    ),
  )
const routes = createRoutes({
  '/src/client/index.cat': load,
  '/src/client/usuaris/[id].cat': load,
  '/src/client/usuaris/nou.cat': load,
  '/src/client/usuaris/index.cat': load,
  '/src/client/grups/[grup]/usuaris/[id].cat': load,
})

test('arrel, index de carpeta i prioritat dels segments fixos', () => {
  assert.equal(matchRoute(routes, '/')?.route.path, '/')
  assert.equal(matchRoute(routes, '/usuaris/')?.route.path, '/usuaris')
  assert.equal(matchRoute(routes, '/usuaris/nou')?.route.path, '/usuaris/nou')
})

test('paràmetres dinàmics imbricats i descodificats', () => {
  const match = matchRoute(routes, '/grups/equip%20A/usuaris/123')
  assert.equal(match?.params.grup, 'equip A')
  assert.equal(match?.params.id, '123')
  assert.equal(matchRoute(routes, '/usuaris/a%2Fb')?.params.id, 'a/b')
})

test('rutes inexistents i codificació incorrecta', () => {
  for (const path of [
    '/absent',
    '/usuaris/1/extra',
    '/usuaris/%ZZ',
    '/usuaris//',
  ]) {
    assert.equal(matchRoute(routes, path), null)
  }
})

test('rebutja rutes ambigües i paràmetres invàlids', () => {
  assert.throws(
    () =>
      createRoutes({
        '/src/client/a.cat': load,
        '/src/client/a/index.cat': load,
      }),
    /ambigua/,
  )
  assert.throws(
    () =>
      createRoutes({
        '/src/client/[id].cat': load,
        '/src/client/[slug].cat': load,
      }),
    /ambigua/,
  )
  assert.throws(
    () => createRoutes({ '/src/client/[id]/[id].cat': load }),
    /repetit/,
  )
  assert.throws(
    () => createRoutes({ '/src/client/[...all].cat': load }),
    /no vàlid/,
  )
})
