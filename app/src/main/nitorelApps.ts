import { BrowserWindow, session } from 'electron'
import { getMainWindow } from './mainWindow'
import { NITOREL_PROFILE, getNitorelAccount } from './nitorelBridge'

/*
 * Dump, Marks and Day open in their own app windows (not tabs), in the same
 * `persist:horizon` session as Nitorel Surf's web tabs, so the nitorel.com sign-in is shared.
 * One window per app: opening it again brings the existing one to the front.
 * Only *.nitorel.com pages load inside; any other link opens as a Surf tab.
 * Signed out: the window opens the Nitorel sign-in page first and switches to the app
 * as soon as the session cookie appears.
 */

export type NitorelApp = 'dump' | 'marks' | 'day'

const APPS: Record<NitorelApp, { title: string; url: string }> = {
  dump: { title: 'Nitorel Dump', url: 'https://dump.nitorel.com' },
  marks: { title: 'Nitorel Marks', url: 'https://marks.nitorel.com' },
  day: { title: 'Nitorel Day', url: 'https://day.nitorel.com/today' }
}

const windows = new Map<NitorelApp, BrowserWindow>()

export const isNitorelApp = (value: unknown): value is NitorelApp =>
  typeof value === 'string' && Object.hasOwn(APPS, value)

function isNitorelPage(raw: string): boolean {
  try {
    const url = new URL(raw)
    return (
      url.protocol === 'https:' &&
      (url.hostname === 'nitorel.com' || url.hostname.endsWith('.nitorel.com'))
    )
  } catch {
    return false
  }
}

export function openNitorelApp(app: NitorelApp, openInTab: (url: string) => void) {
  const existing = windows.get(app)
  if (existing && !existing.isDestroyed()) {
    if (existing.isMinimized()) existing.restore()
    existing.show()
    existing.focus()
    return
  }

  const { title, url } = APPS[app]
  const parent = getMainWindow()
  const bounds = parent && !parent.isDestroyed() ? parent.getBounds() : null
  const width = 1040
  const height = 760

  const win = new BrowserWindow({
    title,
    width,
    height,
    minWidth: 420,
    minHeight: 480,
    ...(bounds
      ? {
          x: Math.round(bounds.x + (bounds.width - width) / 2),
          y: Math.round(bounds.y + Math.max(40, (bounds.height - height) / 2))
        }
      : {}),
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#fbf6ec',
    webPreferences: {
      session: session.fromPartition('persist:horizon'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  })
  windows.set(app, win)

  const contents = win.webContents
  // Keep the app's own title in the window bar.
  win.on('page-title-updated', (event) => event.preventDefault())
  win.once('ready-to-show', () => win.show())
  win.on('closed', () => {
    if (windows.get(app) === win) windows.delete(app)
  })

  contents.on('will-navigate', (event, target) => {
    if (isNitorelPage(target)) return
    event.preventDefault()
    if (/^https?:\/\//i.test(target)) openInTab(target)
  })
  contents.setWindowOpenHandler(({ url: target }) => {
    if (/^https?:\/\//i.test(target)) openInTab(target)
    return { action: 'deny' }
  })
  // Behaves like an app: Ctrl/Cmd+W closes the window.
  contents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && (input.control || input.meta) && input.key.toLowerCase() === 'w') {
      event.preventDefault()
      win.close()
    }
  })

  void loadWhenSignedIn(win, url)
}

async function loadWhenSignedIn(win: BrowserWindow, url: string) {
  const signedIn = await getNitorelAccount().catch(() => null)
  if (win.isDestroyed()) return
  if (signedIn) {
    win.loadURL(url)
    return
  }

  // Wait on the sign-in page; after each page load check the session again.
  const contents = win.webContents
  const recheck = async () => {
    if (win.isDestroyed()) return
    const account = await getNitorelAccount().catch(() => null)
    if (!account || win.isDestroyed()) return
    contents.off('did-finish-load', recheck)
    win.loadURL(url)
  }
  contents.on('did-finish-load', recheck)
  win.loadURL(NITOREL_PROFILE)
}
