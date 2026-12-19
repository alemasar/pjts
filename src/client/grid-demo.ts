import { createTable } from '../../cat'
import type { TableCell } from '../../cat'

export function mountGridDemo(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>('[data-grid-controls]')
  const target = root.querySelector<HTMLElement>('[data-grid-table]')
  const error = root.querySelector<HTMLElement>('[data-grid-error]')
  const summary = root.querySelector<HTMLElement>('[data-grid-summary]')
  if (!form || !target || !error || !summary) return

  const table = createTable(target, { rows: 4, columns: 4 })
  function update() {
    if (!form!.reportValidity()) return
    const values = new FormData(form!)
    const rows = Number(values.get('rows'))
    const columns = Number(values.get('columns'))
    const cells: TableCell[] = []
    if (values.has('merge')) {
      if (columns >= 2) cells.push({ row: 1, column: 1, colspan: 2 })
      if (rows >= 2 && columns >= 3)
        cells.push({ row: 1, column: 3, rowspan: 2 })
      if (rows >= 4) cells.push({ row: 3, column: 1, rowspan: 2 })
      if (rows >= 3 && columns >= 3)
        cells.push({ row: 3, column: 2, colspan: 2 })
    }
    try {
      table.update({ rows, columns, cells })
      error!.textContent = ''
      summary!.textContent = `${rows} files × ${columns} columnes · ${cells.length} cel·les combinades`
    } catch (cause) {
      error!.textContent =
        cause instanceof Error ? cause.message : 'Configuració no vàlida.'
    }
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    update()
  })
  form.addEventListener('change', update)
  update()
}
