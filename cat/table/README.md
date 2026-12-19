# Taula dinàmica

`createTable` genera una taula amb `div` i CSS Grid a partir d'una configuració.
Importa els estils de `cat/table/styles.scss` una vegada al client.

```ts
import { createTable } from '../../cat'

const target = document.querySelector<HTMLElement>('#taula')!
const table = createTable(target, {
  rows: 4,
  columns: 4,
  label: 'Exemple de taula',
  cells: [
    { row: 1, column: 1, colspan: 2 },
    { row: 1, column: 3, rowspan: 2 },
    {
      row: 3,
      column: 1,
      rowspan: 2,
      colspan: 2,
      text: 'Personalitzat',
      background: '#cce5ff',
    },
  ],
})

table.update({
  rows: 3,
  columns: 5,
  cells: [{ row: 1, column: 2, colspan: 3 }],
})
```

Les coordenades comencen a 1. `rowspan` i `colspan` valen 1 per defecte.
`cells` és opcional: les posicions que no estan ocupades es generen automàticament.
Cada cel·la rep un color diferent i un text de fila i columna si no s'especifiquen.
Els textos personalitzats s'insereixen amb `textContent`.

`update` substitueix la configuració completa. Les dimensions i els spans han de
ser enters positius. Es rebutgen superposicions, cel·les fora de la graella i
configuracions de més de 10000 posicions; una actualització invàlida conserva
la taula anterior. Les variables CSS `--cat-gap` i les classes `.cat-table`
permeten ajustar-ne la presentació.

L'exemple de `src/client/index.cat` permet canviar files i columnes i activar
combinacions que s'adapten a les dimensions disponibles. La configuració de
l'exemple viu a `src/client/grid-demo.ts`; el component genèric és a `cat/table/`.
