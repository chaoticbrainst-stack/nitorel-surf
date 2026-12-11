import { ElectronBlocker } from '@ghostery/adblocker-electron'
import fetch from 'cross-fetch'
import { session } from 'electron'
import { changeMenuItemLabel } from './appMenu'
import { getUserConfig, updateUserConfigSettings } from './config'
import { ipcSenders } from './ipcHandlers'
import { getWebRequestManager } from './webRequestManager'
import { isAdblockExempt } from './adblockAllowlist'

let blocker: ElectronBlocker | null = null

let removeBeforeRequest: (() => void) | null = null
let removeHeadersReceived: (() => void) | null = null

export async function setupAdblocker() {
  // blocker = await ElectronBlocker.fromPrebuiltAdsOnly(fetch, {
  //   path: join(app.getPath('userData'), 'adblocker.bin'),
  //   read: fs.readFile,
  //   write: fs.writeFile
  // })
  // TODO: caching might be the cause
  blocker = await ElectronBlocker.fromPrebuiltAdsOnly(fetch)

  // The DOM mutation observer sends an IPC round trip for every DOM change.
  // Streaming pages (AI chats) change the DOM constantly, which made the whole
  // browser sluggish. Network blocking and first-load cosmetics stay on.
  blocker.onIsMutationObserverEnabled = async () => false

  // Cosmetic filters and scriptlets are injected through a preload, outside
  // webRequest, so the allowlist has to be applied here as well.
  const injectCosmetics = blocker.onInjectCosmeticFilters
  blocker.onInjectCosmeticFilters = async (event, url, msg) => {
    if (isAdblockExempt(url)) return
    return injectCosmetics(event, url, msg)
  }
}

export function initAdblocker(partition: string) {
  if (!blocker) return

  // Get initial state
  const config = getUserConfig()
  const isEnabled = config.settings.adblockerEnabled ?? false

  setAdblockerState(partition, isEnabled)
}

export function setAdblockerState(partition: string, state: boolean): void {
  if (!blocker) return

  const webRequestManager = getWebRequestManager()
  const targetSession = session.fromPartition(partition)

  if (state) {
    if (!blocker.isBlockingEnabled(targetSession)) {
      blocker.enableBlockingInSession(targetSession, false)
      const active = blocker
      const exempt = (
        details: Electron.OnBeforeRequestListenerDetails | Electron.OnHeadersReceivedListenerDetails
      ) => {
        let pageUrl: string | undefined
        try {
          pageUrl = details.webContents?.getURL()
        } catch {
          pageUrl = undefined
        }
        return isAdblockExempt(details.url, pageUrl)
      }
      removeBeforeRequest = webRequestManager.addBeforeRequest(
        targetSession,
        (details, callback) =>
          exempt(details) ? callback({}) : active.onBeforeRequest(details, callback)
      )
      removeHeadersReceived = webRequestManager.addHeadersReceived(
        targetSession,
        (details, callback) =>
          exempt(details) ? callback({}) : active.onHeadersReceived(details, callback)
      )
    }
  } else {
    if (blocker.isBlockingEnabled(targetSession)) {
      blocker.disableBlockingInSession(targetSession)
      if (removeBeforeRequest) removeBeforeRequest()
      if (removeHeadersReceived) removeHeadersReceived()
      removeBeforeRequest = null
      removeHeadersReceived = null
    }
  }
  // Store state
  updateUserConfigSettings({ adblockerEnabled: state })

  // Notify renderer
  ipcSenders.adBlockChanged(partition, state)

  // Modify menu item status
  changeMenuItemLabel('adblocker', state ? 'Disable Adblocker' : 'Enable Adblocker')
}

export function getAdblockerState(partition: string): boolean {
  if (!blocker) return false
  const isEnabled = blocker.isBlockingEnabled(session.fromPartition(partition))

  const config = getUserConfig()
  const stored = config.settings.adblockerEnabled ?? false

  if (stored !== isEnabled) {
    setAdblockerState(partition, isEnabled)
  }

  return isEnabled
}

export function toggleAdblocker(partition: string): boolean {
  const isEnabled = getAdblockerState(partition)
  const newState = !isEnabled

  setAdblockerState(partition, newState)

  return newState
}

export function getAdblocker(): ElectronBlocker | null {
  return blocker
}
