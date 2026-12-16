import { defineHandler } from 'nitro'
import { Eta } from 'eta'

const eta = new Eta({ autoEscape: true })

export default defineHandler(() => {
  const html = eta.renderString(
    `<!doctype html>
<html lang="ca">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Exemple SSR</title>
  </head>
  <body>
    <h1><%= it.title %></h1>
    <p>HTML generat al servidor amb escapament automàtic.</p>
    <a href="/">Tornar</a>
  </body>
</html>`,
    { title: 'Nitro + Eta' },
  )

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
})
