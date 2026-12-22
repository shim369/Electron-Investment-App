import { app, BrowserWindow, dialog, type WebContents } from 'electron'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import type { ExportResult } from '../shared/api'

// Saves the page as an A4 PDF, laid out by its print styles, where the user chooses.
export async function exportPdf(contents: WebContents): Promise<ExportResult> {
  const window = BrowserWindow.fromWebContents(contents)
  const options = {
    title: 'Export PDF',
    defaultPath: join(app.getPath('documents'), 'investment_portfolio.pdf'),
    filters: [{ name: 'PDF', extensions: ['pdf'] }]
  }
  const { canceled, filePath } = window
    ? await dialog.showSaveDialog(window, options)
    : await dialog.showSaveDialog(options)
  if (canceled || !filePath) return 'canceled'

  try {
    const pdf = await contents.printToPDF({
      pageSize: 'A4',
      printBackground: true,
      preferCSSPageSize: true
    })
    await writeFile(filePath.toLowerCase().endsWith('.pdf') ? filePath : `${filePath}.pdf`, pdf)
    return 'saved'
  } catch {
    return 'failed'
  }
}
