const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron')
const path = require('path')
const fs = require('fs')
const { initDB, getDados, setDados } = require('./db.cjs')

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'Precificador',
    icon: path.join(__dirname, '..', 'build', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }
}

app.whenReady().then(async () => {
  await initDB()
  registerIPC()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

function registerIPC() {
  ipcMain.handle('db:get', (_event, modulo, chave) => {
    return getDados(modulo, chave)
  })

  ipcMain.handle('db:set', (_event, modulo, chave, valor) => {
    setDados(modulo, chave, valor)
    return { ok: true }
  })

  ipcMain.handle('open-external', (_event, url) => {
    if (typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://'))) {
      shell.openExternal(url)
    }
  })

  ipcMain.handle('db:backup', async () => {
    const dbPath = path.join(app.getPath('userData'), 'precificador.db')
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Salvar backup',
      defaultPath: `precificador-backup-${new Date().toISOString().slice(0, 10)}.db`,
      filters: [{ name: 'Banco de dados', extensions: ['db'] }],
    })
    if (result.canceled) return { ok: false }
    fs.copyFileSync(dbPath, result.filePath)
    return { ok: true, path: result.filePath }
  })

  ipcMain.handle('db:restore', async () => {
    const dbPath = path.join(app.getPath('userData'), 'precificador.db')
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Restaurar backup',
      filters: [{ name: 'Banco de dados', extensions: ['db'] }],
      properties: ['openFile'],
    })
    if (result.canceled) return { ok: false }
    fs.copyFileSync(result.filePaths[0], dbPath)
    return { ok: true, restart: true }
  })
}
