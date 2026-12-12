// XXX: https://source.chromium.org/chromium/chromium/src/+/main:third_party/blink/renderer/modules/permissions/permission_descriptor.idl

import { dialog, OpenExternalPermissionRequest } from 'electron'
import { checkPermission, getUrlOrigin, normalizePermissionType, shouldShortCircuit } from './permissionPolicy'
import {
  getPermissionConfig,
  updatePermissionConfig,
  removePermission,
  clearSessionPermissions,
  clearAllPermissions
} from './config'

interface PermissionRequest {
  type: string
  details: Record<string, any>
}

interface PermissionHandler {
  getName: (req: PermissionRequest) => string
  getMessage: (req: PermissionRequest) => string
  getDialogBoxType: () => 'warning' | 'info'
}

const handlers: Partial<Record<string, PermissionHandler>> = {
  media: {
    getName: (req) => {
      const types = req.details.mediaTypes || []
      if (types.includes('audio') && types.includes('video')) return 'Kamera ve Mikrofon'
      if (types.includes('audio')) return 'Mikrofon'
      if (types.includes('video')) return 'Kamera'
      return 'Medya'
    },
    getMessage: (req) => {
      const types = req.details.mediaTypes || []
      if (types.includes('audio') && types.includes('video'))
        return 'Bu web sitesi kameranı ve mikrofonunu kullanmak istiyor.'
      if (types.includes('audio')) return 'Bu web sitesi mikrofonunu kullanmak istiyor.'
      if (types.includes('video')) return 'Bu web sitesi kameranı kullanmak istiyor.'
      return 'Bu web sitesi medya cihazlarına erişmek istiyor.'
    },
    getDialogBoxType: () => 'info'
  },
  geolocation: {
    getName: () => 'Konum',
    getMessage: () => 'Bu web sitesi konumunu öğrenmek istiyor.',
    getDialogBoxType: () => 'info'
  },
  notifications: {
    getName: () => 'Bildirimler',
    getMessage: () => 'Bu web sitesi sana bildirim göndermek istiyor.',
    getDialogBoxType: () => 'info'
  },
  openExternal: {
    getName: () => 'Harici Uygulama',
    getMessage: () => 'Bu web sitesi harici bir uygulama açmak istiyor.',
    getDialogBoxType: () => 'warning'
  },
  'clipboard-read': {
    getName: () => 'Pano',
    getMessage: () => 'Bu web sitesi panonu okumak istiyor.',
    getDialogBoxType: () => 'info'
  },
  'window-management': {
    getName: () => 'Pencere Yönetimi',
    getMessage: () => 'Bu web sitesi tarayıcı pencerelerini yönetmek istiyor.',
    getDialogBoxType: () => 'info'
  },
  'persistent-storage': {
    getName: () => 'Kalıcı Depolama',
    getMessage: () => 'Bu web sitesi verilerini yerel olarak kalıcı saklamak istiyor.',
    getDialogBoxType: () => 'info'
  }
  // TODO: soooooon
  // 'display-capture': {
  //   getName: () => 'Screen Capture',
  //   getMessage: () => 'This website wants to capture your screen content.'
  // },
}

const defaultHandler: PermissionHandler = {
  getName: (req) => prettifyPermissionType(req.type),
  getMessage: (req) => `Bu web sitesi ${prettifyPermissionType(req.type)} izni istiyor.`,
  getDialogBoxType: () => 'info'
}

const getHandler = (type: string): PermissionHandler => {
  return handlers[type] || defaultHandler
}

const prettifyPermissionType = (type: string): string => {
  return type
    .split(/(?=[A-Z])|[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

const formatWebsiteInfo = (url: string): string => {
  try {
    const { hostname, port } = new URL(url)
    return `${hostname}${port ? ':' + port : ''}`
  } catch (error) {
    return url
  }
}

const allowedExternalProtocol = (
  url: string | undefined
): { valid: boolean; protocol?: string } => {
  if (!url) {
    return { valid: false }
  }
  try {
    const { protocol } = new URL(url)
    switch (protocol) {
      case 'zoomus:':
      case 'slack:':
      case 'spotify:':
      case 'steam:':
      case 'discord:':
      case 'skype:':
      // microsoft teams
      case 'msteams:':
      case 'whatsapp:':
      // telegram
      case 'tg:':
      case 'notion:':
      case 'vscode:':
      case 'mailto:':
      // telephone dialer
      case 'tel:':
      // apple maps
      case 'maps:':
      // google maps
      case 'comgooglemaps:':
      case 'linkedin:':
        return { valid: true, protocol: protocol }
      default:
        return { valid: false }
    }
  } catch (error) {
    return { valid: false }
  }
}

export function setupPermissionHandlers(session: Electron.Session) {
  const sessionId = session.getStoragePath() || 'default'

  // Do not grant device access without a dedicated device chooser and consent flow.
  session.setDevicePermissionHandler(() => false)
  session.setPermissionCheckHandler((_contents, permission, requestingOrigin, details) =>
    checkPermission(permission, requestingOrigin, details, getPermissionConfig()[sessionId])
  )

  session.setPermissionRequestHandler(async (_contents, originalPermission, callback, details) => {
    const origin = getUrlOrigin(details.requestingUrl)
    if (origin === null) {
      callback(false)
      return
    }

    const request: PermissionRequest = { type: originalPermission, details }
    let permission = normalizePermissionType(request.type, request.details)
    if (permission === 'media') {
      callback(false)
      return
    }
    const shortCircuit = shouldShortCircuit(permission)
    if (shortCircuit !== null) {
      callback(shortCircuit)
      return
    }

    if (request.type === 'openExternal') {
      const { valid, protocol } = allowedExternalProtocol(
        (details as OpenExternalPermissionRequest).externalURL
      )
      if (!valid) {
        callback(false)
        return
      }
      if (protocol) {
        permission = `${permission}:${protocol}`
      }
    }

    const websiteInfo = formatWebsiteInfo(details.requestingUrl)
    const config = getPermissionConfig()
    const cachedDecision = config[sessionId]?.[origin]?.[permission]

    if (cachedDecision !== undefined) {
      callback(cachedDecision)
      return
    }
    const handler = getHandler(request.type)
    const response = await dialog.showMessageBox({
      type: handler.getDialogBoxType(),
      buttons: ['İzin Ver', 'Reddet'],
      defaultId: 1,
      cancelId: 1,
      title: `${handler.getName(request)} İzni`,
      message: handler.getMessage(request),
      detail: `${websiteInfo}`,
      checkboxLabel: 'Bu kararı hatırla',
      checkboxChecked: false
    })

    const decision = response.response === 0
    if (response.checkboxChecked) updatePermissionConfig(sessionId, origin, permission, decision)
    callback(decision)
  })

  return {
    clearSessionPermissions: () => clearSessionPermissions(sessionId),
    removePermission: (origin: string, permission: string) =>
      removePermission(sessionId, origin, permission),
    clearAllPermissions
  }
}
