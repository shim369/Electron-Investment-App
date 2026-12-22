import { contextBridge } from 'electron'

// Only named, purpose-built functions reach the page. The page gets no
// ipcRenderer, Node or Electron objects.
const api = {}

contextBridge.exposeInMainWorld('api', api)
