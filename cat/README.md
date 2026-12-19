# Cat

Framework local encapsulat a `cat/`. El router descobreix els fitxers
`src/client/**/*.cat` amb Vite. El plugin `cat()` de `cat/vite/index.ts`, registrat
a `vite.config.ts`, transforma cada fitxer en un mòdul JavaScript que exporta
`path` i `html`, i `{ path, html }` com a exportació per defecte.
Per exemple, `usuaris/[id].cat` exporta `path: '/usuaris/:id'` i el seu HTML.

El router carrega aquests mòduls a la variable `pages` amb
`import.meta.glob` i les opcions `eager: true` i `import: 'default'`.
Les pàgines es carreguen amb el client; la ruta es calcula durant la transformació.

| Fitxer dins de `src/client/` | Ruta               |
| ---------------------------- | ------------------ |
| `index.cat`                  | `/`                |
| `sobre.cat`                  | `/sobre`           |
| `usuaris/index.cat`          | `/usuaris`         |
| `usuaris/nou.cat`            | `/usuaris/nou`     |
| `usuaris/[id].cat`           | `/usuaris/:id`     |
| `grups/[grup]/[id].cat`      | `/grups/:grup/:id` |

Els segments fixos tenen prioritat sobre els paràmetres. Les rutes ambigües
generen un error. Cada paràmetre ocupa un segment i es descodifica amb
`decodeURIComponent`. La barra final és opcional.

```ts
import { createRouter } from '../../cat'

const router = createRouter({
  target: document.querySelector<HTMLElement>('#app')!,
  onRoute({ params }, url) {
    console.log(params.id, url.searchParams.get('pagina'))
  },
})
await router.start()
await router.navigate('/usuaris/123')
console.log(router.current?.params.id)
// Per desmuntar: router.stop()
```

El router gestiona els enllaços interns coneguts i els botons enrere/endavant.
Els enllaços externs, descàrregues, noves pestanyes i rutes del servidor com
`/exemple` segueixen la navegació del navegador. Nitro serveix `index.html`
en obrir directament una ruta del client.

Els `.cat` contenen HTML de confiança del projecte. Encara no hi ha compilador
de components, interpolació, execució de scripts ni estils propis del format.
Els paràmetres s'exposen a `onRoute` i `router.current`; per mostrar-los al DOM
utilitza `textContent`. Una ruta inexistent mostra un 404 al client; el document
HTML inicial continua tenint estat HTTP 200.

Executa `npm test` per comprovar la resolució de rutes.
