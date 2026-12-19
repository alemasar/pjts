import { createRoutes, matchRoute } from './routes'
import type { Page, RouteMatch } from './routes'

const pages = import.meta.glob<Page>('/src/client/**/*.cat', {
  eager: true,
  import: 'default',
})

export interface RouterOptions {
  target: HTMLElement
  onRoute?: (match: RouteMatch, url: URL) => void
}

export function createRouter({ target, onRoute }: RouterOptions) {
  const routes = createRoutes(pages)
  let revision = 0
  let started = false
  let current: RouteMatch | null = null

  async function render() {
    const request = ++revision
    const url = new URL(location.href)
    const match = matchRoute(routes, url.pathname)
    try {
      const html = match
        ? match.route.html
        : '<h1>404</h1><p>Pàgina no trobada.</p>'
      if (request !== revision) return
      target.innerHTML = html
      current = match
      if (match) onRoute?.(match, url)
    } catch (error) {
      if (request !== revision) return
      current = null
      target.textContent = 'No s’ha pogut carregar la pàgina.'
      console.error(error)
    }
  }

  async function navigate(href: string, replace = false) {
    const url = new URL(href, location.href)
    if (url.origin !== location.origin || !matchRoute(routes, url.pathname)) {
      location.assign(url.href)
      return
    }
    history[replace ? 'replaceState' : 'pushState'](null, '', url)
    await render()
    if (url.hash && location.href === url.href) {
      let id = url.hash.slice(1)
      try {
        id = decodeURIComponent(id)
      } catch {
        // A malformed fragment can still name an element literally.
      }
      document.getElementById(id)?.scrollIntoView()
    }
  }

  function click(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    const anchor =
      event.target instanceof Element ? event.target.closest('a') : null
    if (
      !anchor ||
      !anchor.hasAttribute('href') ||
      anchor.hasAttribute('download') ||
      (anchor.target && anchor.target !== '_self') ||
      anchor.relList.contains('external')
    )
      return
    const url = new URL(anchor.href)
    if (url.origin !== location.origin || !matchRoute(routes, url.pathname))
      return
    if (
      url.pathname === location.pathname &&
      url.search === location.search &&
      url.hash
    )
      return
    event.preventDefault()
    void navigate(url.href)
  }

  function popstate() {
    void render()
  }

  return {
    routes,
    get current() {
      return current
    },
    navigate,
    async start() {
      if (started) return
      started = true
      document.addEventListener('click', click)
      window.addEventListener('popstate', popstate)
      await render()
    },
    stop() {
      started = false
      revision++
      document.removeEventListener('click', click)
      window.removeEventListener('popstate', popstate)
    },
  }
}

export { createRoutes, matchRoute } from './routes'
export type { Page, Route, RouteMatch } from './routes'
