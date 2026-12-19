export interface TableCell {
  row: number
  column: number
  rowspan?: number
  colspan?: number
  text?: string
  background?: string
}

export interface TableConfig {
  rows: number
  columns: number
  cells?: TableCell[]
  label?: string
}

export interface ResolvedCell extends TableCell {
  rowspan: number
  colspan: number
  text: string
  background: string
}

function positiveInteger(value: number, name: string) {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(`${name} ha de ser un enter positiu.`)
  }
}

function coordinates(
  row: number,
  column: number,
  rowspan: number,
  colspan: number,
) {
  const rows =
    rowspan === 1 ? `Fila ${row}` : `Files ${row}–${row + rowspan - 1}`
  const columns =
    colspan === 1
      ? `Columna ${column}`
      : `Columnes ${column}–${column + colspan - 1}`
  return `${rows} · ${columns}`
}

export function resolveTable(config: TableConfig): ResolvedCell[] {
  positiveInteger(config.rows, 'rows')
  positiveInteger(config.columns, 'columns')
  if (config.rows * config.columns > 10000) {
    throw new Error('La graella admet com a màxim 10000 posicions.')
  }
  const occupied = new Set<string>()
  const cells: TableCell[] = []
  for (const cell of config.cells ?? []) {
    const { row, column, rowspan = 1, colspan = 1 } = cell
    for (const [name, value] of Object.entries({
      row,
      column,
      rowspan,
      colspan,
    })) {
      positiveInteger(value, name)
    }
    if (
      row + rowspan - 1 > config.rows ||
      column + colspan - 1 > config.columns
    ) {
      throw new Error(`La cel·la ${row},${column} surt de la graella.`)
    }
    for (let r = row; r < row + rowspan; r++) {
      for (let c = column; c < column + colspan; c++) {
        const key = `${r}:${c}`
        if (occupied.has(key))
          throw new Error(`Cel·les superposades a ${r},${c}.`)
        occupied.add(key)
      }
    }
    cells.push({ ...cell, rowspan, colspan })
  }
  for (let row = 1; row <= config.rows; row++) {
    for (let column = 1; column <= config.columns; column++) {
      if (!occupied.has(`${row}:${column}`)) cells.push({ row, column })
    }
  }
  return cells
    .sort((a, b) => a.row - b.row || a.column - b.column)
    .map((cell, index, all) => {
      const { rowspan = 1, colspan = 1 } = cell
      return {
        ...cell,
        rowspan,
        colspan,
        text: cell.text ?? coordinates(cell.row, cell.column, rowspan, colspan),
        background:
          cell.background ?? `hsl(${(index * 360) / all.length} 70% 86%)`,
      }
    })
}
