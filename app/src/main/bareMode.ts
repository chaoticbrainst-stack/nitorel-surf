import { app, BrowserWindow, session } from 'electron'
import { normalizeElectronUserAgent } from './userAgent'

/*
 * Diagnostic mode: NITOREL_SURF_BARE=<url> opens that URL in a plain Electron window,
 * with the browsing session (same logins) but none of Nitorel Surf's UI, preloads,
 * request hooks or adblocker. If a page is fast here and slow in the full app, the
 * slowdown comes from the app's own layers, not from Electron.
 */
export function runBareModeIfRequested(): boolean {
  const target = process.env.NITOREL_SURF_BARE
  if (!target) return false

  app.whenReady().then(() => {
    const ses = session.fromPartition('persist:horizon')
    ses.setUserAgent(normalizeElectronUserAgent(ses.getUserAgent(), false))
    const win = new BrowserWindow({
      width: 1280,
      height: 860,
      title: 'Nitorel Surf (bare)',
      webPreferences: { session: ses, sandbox: true, contextIsolation: true }
    })
    const started = Date.now()
    win.webContents.on('did-finish-load', () => {
      console.log(`[bare] did-finish-load after ${Date.now() - started} ms`)
    })
    win.loadURL(target.startsWith('http') ? target : 'https://claude.ai/')
  })
  app.on('window-all-closed', () => app.quit())
  return true
}
