import { contextBridge, ipcRenderer } from 'electron'
import type { AppApi } from '../shared/api'

// Only named, purpose-built functions reach the page. The page gets no
// ipcRenderer, Node or Electron objects.
const api: AppApi = {
  getQuote: (symbol) => ipcRenderer.invoke('quote:get', String(symbol)),
  getNews: () => ipcRenderer.invoke('news:get'),
  exportPdf: () => ipcRenderer.invoke('pdf:export')
}

contextBridge.exposeInMainWorld('api', api)
