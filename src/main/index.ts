import { app, shell, BrowserWindow, session, ipcMain, type IpcMainInvokeEvent } from 'electron'
import { join } from 'path'
import { pathToFileURL } from 'url'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { getNews, getQuote } from './market'
import { exportPdf } from './pdf'

const rendererDevUrl = is.dev ? process.env['ELECTRON_RENDERER_URL'] : undefined
const rendererFile = join(__dirname, '../renderer/index.html')
const rendererFileUrl = pathToFileURL(rendererFile).href

// The app's own page: the dev server in development, the bundled file in production.
function isAppUrl(url: string): boolean {
  try {
    const target = new URL(url)
    if (rendererDevUrl) return target.origin === new URL(rendererDevUrl).origin
    target.hash = ''
    target.search = ''
    return target.href === rendererFileUrl
  } catch {
    return false
  }
}

// IPC is answered only for the app's own page in an app window, never for other frames.
function fromApp(event: IpcMainInvokeEvent): boolean {
  const frame = event.senderFrame
  return Boolean(frame && frame === event.sender.mainFrame && isAppUrl(frame.url))
}

function handle<T>(
  channel: string,
  listener: (event: IpcMainInvokeEvent, ...args: unknown[]) => Promise<T>
): void {
  ipcMain.handle(channel, (event, ...args) => {
    if (!fromApp(event)) throw new Error('Blocked IPC from an unexpected sender')
    return listener(event, ...args)
  })
}

// Links leave the app only as https pages in the default browser.
function openExternal(url: string): void {
  try {
    if (new URL(url).protocol === 'https:') void shell.openExternal(url)
  } catch {
    // not a URL: ignore
  }
}

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 720,
    minHeight: 600,
    backgroundColor: '#ffffff',
    title: 'Investment Tracker',
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    // On macOS the top bar sits under the window buttons and moves the window.
    ...(process.platform === 'darwin' ? { titleBarStyle: 'hiddenInset' as const } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
      webviewTag: false,
      spellcheck: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url)
    return { action: 'deny' }
  })

  // Never navigate the app window away from the app's own page.
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (isAppUrl(url)) return
    event.preventDefault()
    openExternal(url)
  })
  mainWindow.webContents.on('will-redirect', (event, url) => {
    if (!isAppUrl(url)) event.preventDefault()
  })

  if (rendererDevUrl) {
    mainWindow.loadURL(rendererDevUrl)
  } else {
    mainWindow.loadFile(rendererFile)
  }
}

// No webviews, and no camera, microphone, location or other permissions.
app.on('web-contents-created', (_, contents) => {
  contents.on('will-attach-webview', (event) => event.preventDefault())
})

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')

  session.defaultSession.setPermissionRequestHandler((_, __, callback) => callback(false))
  session.defaultSession.setPermissionCheckHandler(() => false)

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  handle('quote:get', (_, symbol) => getQuote(symbol))
  handle('news:get', () => getNews())
  handle('pdf:export', (event) => exportPdf(event.sender))

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
