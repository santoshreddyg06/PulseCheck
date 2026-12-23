// Account-aware cross-tab logout synchronization.
// Login events are NEVER broadcast so separate tabs can stay signed into different accounts.
// Only LOGOUT_USER for a specific userId is broadcast so other tabs running that SAME account sign out.
import {
  persistTabAuthState,
  syncLogoutForUser,
} from '../store/authSlice.js'

export const AUTH_SYNC_CHANNEL = 'pulsecheck_auth_sync_v2'
export const LOGOUT_EVENT_STORAGE_KEY = 'pulsecheck_logout_event_v2'
const MAX_SEEN_MESSAGES = 100

export function parseLogoutSyncMessage(message) {
  if (!message || typeof message !== 'object') return null
  if (message.type !== 'LOGOUT_USER') return null
  if (!message.userId || typeof message.userId !== 'string') return null
  if (!message.messageId || typeof message.messageId !== 'string') return null

  return {
    type: 'LOGOUT_USER',
    userId: message.userId,
    sourceTabId: message.sourceTabId || null,
    messageId: message.messageId,
    timestamp: message.timestamp || Date.now(),
  }
}

export function createAuthSyncController({
  store,
  tabId,
  onRemoteApply,
  channelName = AUTH_SYNC_CHANNEL,
  logoutEventKey = LOGOUT_EVENT_STORAGE_KEY,
  win = typeof window !== 'undefined' ? window : null,
  BroadcastChannelImpl =
    typeof BroadcastChannel !== 'undefined' ? BroadcastChannel : null,
}) {
  const ownTabId =
    tabId || store.getState().auth?.tabId || `tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const seenMessageIds = new Set()
  let channel = null

  if (BroadcastChannelImpl) {
    try {
      channel = new BroadcastChannelImpl(channelName)
    } catch {
      channel = null
    }
  }

  const rememberMessageId = (messageId) => {
    seenMessageIds.add(messageId)
    if (seenMessageIds.size > MAX_SEEN_MESSAGES) {
      const oldest = seenMessageIds.values().next().value
      seenMessageIds.delete(oldest)
    }
  }

  const processLogoutMessage = (rawData) => {
    const msg = parseLogoutSyncMessage(rawData)
    if (!msg) return false
    if (msg.sourceTabId && msg.sourceTabId === ownTabId) return false
    if (seenMessageIds.has(msg.messageId)) return false

    rememberMessageId(msg.messageId)

    const currentAuth = store.getState().auth
    // Ignore logout events belonging to a different account or unauthenticated tabs.
    if (!currentAuth?.isAuthenticated || currentAuth.user?.id !== msg.userId) {
      return false
    }

    if (onRemoteApply) onRemoteApply(true)
    try {
      store.dispatch(syncLogoutForUser({ userId: msg.userId }))
      persistTabAuthState(store.getState().auth, {
        tabId: ownTabId,
        sessionStorageRef: win?.sessionStorage,
        localStorageRef: win?.localStorage,
        updateRememberedUsers: false,
      })
    } finally {
      if (onRemoteApply) onRemoteApply(false)
    }

    return true
  }

  const broadcastLogout = (userId) => {
    if (!userId) return null

    const message = {
      type: 'LOGOUT_USER',
      userId,
      sourceTabId: ownTabId,
      messageId: `${ownTabId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
    }

    rememberMessageId(message.messageId)

    if (channel) {
      try {
        channel.postMessage(message)
      } catch {
        // Ignore postMessage errors if channel is closed.
      }
    }

    // Fallback signal for environments without BroadcastChannel (same messageId prevents double processing).
    try {
      win?.localStorage?.setItem(logoutEventKey, JSON.stringify(message))
    } catch {
      // Ignore storage quota or private browsing errors gracefully.
    }

    return message
  }

  const handleChannelMessage = (event) => {
    processLogoutMessage(event?.data)
  }

  const handleStorageEvent = (event) => {
    if (event?.key !== logoutEventKey || !event.newValue) return
    try {
      const parsed = JSON.parse(event.newValue)
      processLogoutMessage(parsed)
    } catch {
      // Ignore malformed storage events.
    }
  }

  const handleBeforeUnload = () => {
    destroy()
  }

  if (channel) {
    channel.addEventListener?.('message', handleChannelMessage)
    if (!channel.addEventListener) {
      channel.onmessage = handleChannelMessage
    }
  }

  win?.addEventListener?.('storage', handleStorageEvent)
  win?.addEventListener?.('beforeunload', handleBeforeUnload)

  const destroy = () => {
    if (channel) {
      channel.removeEventListener?.('message', handleChannelMessage)
      channel.close?.()
      channel = null
    }
    win?.removeEventListener?.('storage', handleStorageEvent)
    win?.removeEventListener?.('beforeunload', handleBeforeUnload)
  }

  return {
    tabId: ownTabId,
    broadcastLogout,
    handleChannelMessage,
    handleStorageEvent,
    destroy,
  }
}
