import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolveTable } from './layout.ts'

test('configuracions de diferents dimensions cobreixen tota la graella sense solapaments', () => {
  for (const [rows, columns] of [
    [1, 1],
    [3, 5],
    [4, 4],
    [6, 2],
  ]) {
    const cells = resolveTable({
      rows,
      columns,
      cells:
        rows >= 3 && columns >= 2
          ? [{ row: 1, column: 1, rowspan: 2, colspan: 2 }]
          : [],
    })
    const positions = new Set<string>()
    for (const cell of cells) {
      for (let r = cell.row; r < cell.row + cell.rowspan; r++) {
        for (let c = cell.column; c < cell.column + cell.colspan; c++) {
          const position = `${r}:${c}`
          assert.ok(!positions.has(position))
          positions.add(position)
        }
      }
    }
    assert.equal(positions.size, rows * columns)
    assert.equal(
      new Set(cells.map((cell) => cell.background)).size,
      cells.length,
    )
  }
})

test('etiquetes dels spans i valors personalitzats', () => {
  const cells = resolveTable({
    rows: 2,
    columns: 3,
    cells: [
      { row: 1, column: 1, rowspan: 2 },
      {
        row: 1,
        column: 2,
        colspan: 2,
        text: 'Personalitzat',
        background: '#fff',
      },
    ],
  })
  assert.equal(cells[0].text, 'Files 1–2 · Columna 1')
  assert.equal(cells[1].text, 'Personalitzat')
  assert.equal(cells[1].background, '#fff')
  assert.equal(cells.length, 4)
})

test('rebutja dimensions, spans, límits i superposicions invàlids', () => {
  for (const rows of [0, -1, 1.5, NaN, Infinity])
    assert.throws(() => resolveTable({ rows, columns: 2 }))
  assert.throws(() => resolveTable({ rows: 200, columns: 200 }))
  for (const cell of [
    { row: 0, column: 1 },
    { row: 1, column: 1, colspan: 0 },
    { row: 2, column: 2, rowspan: 2 },
  ]) {
    assert.throws(() => resolveTable({ rows: 2, columns: 2, cells: [cell] }))
  }
  assert.throws(
    () =>
      resolveTable({
        rows: 2,
        columns: 2,
        cells: [
          { row: 1, column: 1, colspan: 2 },
          { row: 1, column: 2 },
        ],
      }),
    /superposades/,
  )
})
