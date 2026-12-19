# PJTS

Projecte Node.js amb Nitro, Vite, TypeScript, SCSS (Sass) i Eta, sense framework al client.

El framework local [Cat](cat/README.md) viu a `cat/` i proporciona el router
de fitxers `.cat` de `src/client/`. `index.cat` correspon a l'arrel de cada carpeta
i `[id].cat` defineix un paràmetre dinàmic. `npm test` comprova la resolució de rutes.

Requereix Node.js 22.22 o superior; es recomana Node.js 24 LTS.

```sh
npm install
npm run dev
```

- `npm run build`: genera client i servidor a `.output/`.
- `npm start`: executa el servidor de producció després de compilar.
- `npm run preview`: previsualitza la compilació.
- `npm run typecheck`: comprova els tipus de TypeScript.
- `npm run lint`: comprova JavaScript i TypeScript amb ESLint, sense avisos permesos.
- `npm run lint:fix`: corregeix els problemes que ESLint pot resoldre automàticament.
- `npm run format`: aplica Prettier al codi, HTML, SCSS, JSON i Markdown.
- `npm run format:check`: comprova el format sense modificar fitxers.
- `npm run check`: executa ESLint, la comprovació de format i els tipus.

ESLint utilitza la configuració recomanada de `typescript-eslint` i `eslint-config-prettier`
per evitar conflictes amb Prettier. TypeScript es manté a la branca 6.0 compatible amb
`typescript-eslint`. Els fitxers generats i els certificats locals s'exclouen de les comprovacions.

`/` carrega el client TypeScript i SCSS. `/exemple` genera HTML al servidor amb Eta.
Els plugins de transformació es poden afegir a `vite.config.ts`.

## HTTPS local

El servidor de desenvolupament escolta a https://gamerize.alemasar.com/ (127.0.0.1, port 443).
El domini ha de resoldre a `127.0.0.1` en aquest PC.

Genera els certificats locals amb [mkcert](https://github.com/FiloSottile/mkcert):

```sh
mkcert -install
mkdir .certs
mkcert -cert-file .certs/gamerize.alemasar.com.pem -key-file .certs/gamerize.alemasar.com-key.pem gamerize.alemasar.com localhost 127.0.0.1 ::1
npm run dev
```

Els certificats i les claus de `.certs/` queden exclosos de Git. A PowerShell, si la política d'execució bloqueja `npm`, utilitza `npm.cmd run dev`.
La compilació i la previsualització no requereixen aquests certificats.

Nitro 3 s'ha instal·lat en versió release candidate per utilitzar la integració `nitro/vite`.
