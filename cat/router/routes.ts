export interface Page {
  path: string
  html: string
}

export interface Route {
  file: string
  path: string
  segments: string[]
  html: string
}

export interface RouteMatch {
  route: Route
  params: Record<string, string>
}

export function getRoutePath(file: string): string {
  const prefix = '/src/client/'
  if (!file.startsWith(prefix) || !file.endsWith('.cat')) {
    throw new Error(`Fitxer de ruta CAT no vàlid: ${file}`)
  }
  const segments = file.slice(prefix.length, -4).split('/')
  if (segments.at(-1) === 'index') segments.pop()
  const names = new Set<string>()
  for (const segment of segments) {
    if (segment.includes('[') || segment.includes(']')) {
      if (!/^\[[a-zA-Z_][a-zA-Z0-9_]*\]$/.test(segment)) {
        throw new Error(`Paràmetre de ruta CAT no vàlid: ${file}`)
      }
      const name = segment.slice(1, -1)
      if (names.has(name)) throw new Error(`Paràmetre repetit: ${file}`)
      names.add(name)
    }
  }
  return (
    '/' +
    segments
      .map((s) => (s.startsWith('[') ? ':' + s.slice(1, -1) : s))
      .join('/')
  )
}

export function createRoutes(pages: Record<string, Page>): Route[] {
  const patterns = new Set<string>()
  return Object.entries(pages)
    .map(([file, page]) => {
      const segments =
        page.path === '/'
          ? []
          : page.path
              .slice(1)
              .split('/')
              .map((s) => (s.startsWith(':') ? '[' + s.slice(1) + ']' : s))
      const pattern = segments
        .map((s) => (s.startsWith('[') ? '[]' : s))
        .join('/')
      if (patterns.has(pattern)) throw new Error(`Ruta CAT ambigua: ${file}`)
      patterns.add(pattern)
      return {
        file,
        path: page.path,
        segments,
        html: page.html,
      }
    })
    .sort((a, b) => {
      for (let i = 0; i < Math.min(a.segments.length, b.segments.length); i++) {
        const difference =
          Number(a.segments[i].startsWith('[')) -
          Number(b.segments[i].startsWith('['))
        if (difference) return difference
      }
      return a.path.localeCompare(b.path)
    })
}

export function matchRoute(
  routes: Route[],
  pathname: string,
): RouteMatch | null {
  let segments: string[]
  try {
    segments = pathname
      .replace(/\/$/, '')
      .slice(1)
      .split('/')
      .filter((s, i, all) => !(all.length === 1 && s === ''))
      .map(decodeURIComponent)
  } catch {
    return null
  }
  for (const route of routes) {
    if (route.segments.length !== segments.length) continue
    const params: Record<string, string> = Object.create(null)
    const matches = route.segments.every((segment, i) => {
      if (segment.startsWith('[')) {
        if (!segments[i]) return false
        params[segment.slice(1, -1)] = segments[i]
        return true
      }
      return segment === segments[i]
    })
    if (matches) return { route, params }
  }
  return null
}
