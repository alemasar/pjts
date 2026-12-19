import { resolveTable } from './layout'
import type { TableConfig } from './layout'

export function createTable(target: HTMLElement, config: TableConfig) {
  function update(next: TableConfig) {
    const cells = resolveTable(next)
    const table = document.createElement('div')
    table.className = 'cat-table'
    table.setAttribute('role', 'table')
    table.setAttribute(
      'aria-label',
      next.label ?? `Taula de ${next.rows} files i ${next.columns} columnes`,
    )
    table.setAttribute('aria-rowcount', String(next.rows))
    table.setAttribute('aria-colcount', String(next.columns))
    table.style.setProperty('--cat-columns', String(next.columns))
    table.style.setProperty('--cat-rows', String(next.rows))
    const rows = Array.from({ length: next.rows }, (_, index) => {
      const row = document.createElement('div')
      row.className = 'cat-table__row'
      row.setAttribute('role', 'row')
      row.setAttribute('aria-rowindex', String(index + 1))
      table.append(row)
      return row
    })
    for (const cell of cells) {
      const element = document.createElement('div')
      element.className = 'cat-table__cell'
      element.setAttribute('role', 'cell')
      element.setAttribute('aria-colindex', String(cell.column))
      element.setAttribute('aria-colspan', String(cell.colspan))
      element.setAttribute('aria-rowspan', String(cell.rowspan))
      element.style.gridRow = `${cell.row} / span ${cell.rowspan}`
      element.style.gridColumn = `${cell.column} / span ${cell.colspan}`
      element.style.backgroundColor = cell.background
      const text = document.createElement('strong')
      text.textContent = cell.text
      element.append(text)
      if (cell.colspan > 1 || cell.rowspan > 1) {
        const spans = document.createElement('span')
        spans.textContent = [
          cell.colspan > 1 ? `colspan: ${cell.colspan}` : '',
          cell.rowspan > 1 ? `rowspan: ${cell.rowspan}` : '',
        ]
          .filter(Boolean)
          .join(' · ')
        element.append(spans)
      }
      rows[cell.row - 1].append(element)
    }
    target.replaceChildren(table)
  }

  update(config)
  return { update }
}

export { resolveTable } from './layout'
export type { TableCell, TableConfig, ResolvedCell } from './layout'
