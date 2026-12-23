import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

function createMemoryStorage() {
  const map = new Map()
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    _map: map,
  }
}

function createFakeBroadcastBus() {
  const channels = new Map()

  class FakeBroadcastChannel {
    constructor(name) {
      this.name = name
      this._handlers = new Set()
      if (!channels.has(name)) channels.set(name, new Set())
      channels.get(name).add(this)
    }

    addEventListener(type, fn) {
      if (type === 'message') this._handlers.add(fn)
    }

    removeEventListener(type, fn) {
      if (type === 'message') this._handlers.delete(fn)
    }

    postMessage(data) {
      const peers = channels.get(this.name) || []
      for (const peer of peers) {
        if (peer === this) continue
        for (const fn of peer._handlers) {
          fn({ data })
        }
      }
    }

    close() {
      channels.get(this.name)?.delete(this)
      this._handlers.clear()
    }
  }

  return FakeBroadcastChannel
}

function createFakeWindow(localStorage, sessionStorage) {
  const listeners = new Map()
  return {
    localStorage,
    sessionStorage,
    addEventListener: (type, fn) => {
      if (!listeners.has(type)) listeners.set(type, new Set())
      listeners.get(type).add(fn)
    },
    removeEventListener: (type, fn) => {
      listeners.get(type)?.delete(fn)
    },
    dispatchStorageEvent: (key, newValue) => {
      for (const fn of listeners.get('storage') || []) {
        fn({ key, newValue })
      }
    },
  }
}

function buildSimulatedTab({
  configureStore,
  authMod,
  monitorsReducer,
  incidentsReducer,
  createAuthSyncController,
  localStorage,
  sessionStorage,
  FakeBC,
}) {
  const win = createFakeWindow(localStorage, sessionStorage)
  const persisted = authMod.loadPersistedAuth({
    sessionStorageRef: sessionStorage,
    localStorageRef: localStorage,
  })
  const tabStore = configureStore({
    reducer: {
      auth: authMod.default,
      monitors: monitorsReducer,
      incidents: incidentsReducer,
    },
    preloadedState: {
      auth: {
        tabId: persisted.tabId,
        user: persisted.user,
        isAuthenticated: persisted.isAuthenticated,
        rememberMe: persisted.rememberMe,
        isInitialized: true,
        loading: false,
        error: null,
      },
    },
  })

  let isRemote = false
  let broadcastCount = 0
  let prevAuth = tabStore.getState().auth

  const sync = createAuthSyncController({
    store: tabStore,
    tabId: persisted.tabId,
    win,
    BroadcastChannelImpl: FakeBC,
    onRemoteApply: (flag) => {
      isRemote = flag
    },
  })

  tabStore.subscribe(() => {
    const nextAuth = tabStore.getState().auth
    if (
      nextAuth.user !== prevAuth.user ||
      nextAuth.isAuthenticated !== prevAuth.isAuthenticated ||
      nextAuth.rememberMe !== prevAuth.rememberMe
    ) {
      const prevWasAuth = prevAuth.isAuthenticated
      const prevUserId = prevAuth.user?.id || null
      prevAuth = nextAuth

      if (!isRemote) {
        authMod.persistTabAuthState(nextAuth, {
          tabId: nextAuth.tabId,
          sessionStorageRef: sessionStorage,
          localStorageRef: localStorage,
          previousUserId: prevUserId,
          updateRememberedUsers: true,
        })
        if (prevWasAuth && !nextAuth.isAuthenticated && prevUserId) {
          broadcastCount += 1
          sync.broadcastLogout(prevUserId)
        }
      }
    }
  })

  return {
    store: tabStore,
    sync,
    win,
    sessionStorage,
    getBroadcastCount: () => broadcastCount,
  }
}

describe('Independent tab sessions, account-aware logout, and data isolation', () => {
  it('supports independent accounts in Tab A and Tab B with refresh persistence', async () => {
    const sharedLS = createMemoryStorage()
    const ssA = createMemoryStorage()
    const ssB = createMemoryStorage()
    const FakeBC = createFakeBroadcastBus()

    const server = await createServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: 'custom',
      logLevel: 'error',
    })
    try {
      const { configureStore } = await import('@reduxjs/toolkit')
      const authMod = await server.ssrLoadModule('/src/store/authSlice.js')
      const monitorsMod = await server.ssrLoadModule('/src/store/monitorsSlice.js')
      const incidentsMod = await server.ssrLoadModule('/src/store/incidentsSlice.js')
      const { createMockSession } = await server.ssrLoadModule('/src/services/authService.js')
      const { createAuthSyncController } = await server.ssrLoadModule('/src/services/authSync.js')

      const deps = {
        configureStore,
        authMod,
        monitorsReducer: monitorsMod.default,
        incidentsReducer: incidentsMod.default,
        createAuthSyncController,
        localStorage: sharedLS,
        FakeBC,
      }

      const tabA = buildSimulatedTab({ ...deps, sessionStorage: ssA })
      const tabB = buildSimulatedTab({ ...deps, sessionStorage: ssB })

      const accountA = createMockSession({ email: 'alice@gmail.com' })
      const accountB = createMockSession({ email: 'bob@gmail.com' })

      // A. Independent login in two tabs
      tabA.store.dispatch(authMod.login({ user: accountA, rememberMe: true }))
      tabB.store.dispatch(authMod.login({ user: accountB, rememberMe: true }))

      assert.equal(tabA.store.getState().auth.user.email, 'alice@gmail.com')
      assert.equal(tabB.store.getState().auth.user.email, 'bob@gmail.com')
      assert.notEqual(tabA.store.getState().auth.tabId, tabB.store.getState().auth.tabId)

      // Both remembered profiles coexist in localStorage without overwriting each other
      const remembered = JSON.parse(sharedLS.getItem(authMod.REMEMBERED_USERS_STORAGE_KEY))
      assert.ok(remembered[accountA.id])
      assert.ok(remembered[accountB.id])

      // D. Simulate refreshing Tab A and Tab B independently
      tabA.sync.destroy()
      tabB.sync.destroy()
      const tabARefreshed = buildSimulatedTab({ ...deps, sessionStorage: ssA })
      const tabBRefreshed = buildSimulatedTab({ ...deps, sessionStorage: ssB })

      assert.equal(tabARefreshed.store.getState().auth.user.email, 'alice@gmail.com')
      assert.equal(tabBRefreshed.store.getState().auth.user.email, 'bob@gmail.com')

      tabARefreshed.sync.destroy()
      tabBRefreshed.sync.destroy()
    } finally {
      await server.close()
    }
  })

  it('logs out only matching-account tabs and ignores duplicate/irrelevant events', async () => {
    const sharedLS = createMemoryStorage()
    const ssA1 = createMemoryStorage()
    const ssA2 = createMemoryStorage()
    const ssB = createMemoryStorage()
    const FakeBC = createFakeBroadcastBus()

    const server = await createServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: 'custom',
      logLevel: 'error',
    })
    try {
      const { configureStore } = await import('@reduxjs/toolkit')
      const authMod = await server.ssrLoadModule('/src/store/authSlice.js')
      const monitorsMod = await server.ssrLoadModule('/src/store/monitorsSlice.js')
      const incidentsMod = await server.ssrLoadModule('/src/store/incidentsSlice.js')
      const { createMockSession } = await server.ssrLoadModule('/src/services/authService.js')
      const { createAuthSyncController } = await server.ssrLoadModule('/src/services/authSync.js')

      const deps = {
        configureStore,
        authMod,
        monitorsReducer: monitorsMod.default,
        incidentsReducer: incidentsMod.default,
        createAuthSyncController,
        localStorage: sharedLS,
        FakeBC,
      }

      const tabA1 = buildSimulatedTab({ ...deps, sessionStorage: ssA1 })
      const tabA2 = buildSimulatedTab({ ...deps, sessionStorage: ssA2 })
      const tabB = buildSimulatedTab({ ...deps, sessionStorage: ssB })

      const accountA = createMockSession({ email: 'alice@gmail.com' })
      const accountB = createMockSession({ email: 'bob@gmail.com' })

      tabA1.store.dispatch(authMod.login({ user: accountA, rememberMe: true }))
      tabA2.store.dispatch(authMod.login({ user: accountA, rememberMe: false }))
      tabB.store.dispatch(authMod.login({ user: accountB, rememberMe: true }))

      // B. Logging out Account A in Tab A1 logs out Tab A2, NOT Tab B
      tabA1.store.dispatch(authMod.logout())

      assert.equal(tabA1.store.getState().auth.isAuthenticated, false)
      assert.equal(tabA2.store.getState().auth.isAuthenticated, false)
      assert.equal(tabB.store.getState().auth.isAuthenticated, true)
      assert.equal(tabB.store.getState().auth.user.email, 'bob@gmail.com')

      // F. No broadcast echo loop from Tab A2 or Tab B
      assert.equal(tabA1.getBroadcastCount(), 1)
      assert.equal(tabA2.getBroadcastCount(), 0)
      assert.equal(tabB.getBroadcastCount(), 0)

      // Duplicate storage event for same logout message does nothing
      const dupMessage = JSON.stringify({
        type: 'LOGOUT_USER',
        userId: accountA.id,
        sourceTabId: tabA1.store.getState().auth.tabId,
        messageId: 'dup-1',
        timestamp: Date.now(),
      })
      tabB.win.dispatchStorageEvent('pulsecheck_logout_event_v2', dupMessage)
      tabB.win.dispatchStorageEvent('pulsecheck_logout_event_v2', dupMessage)
      assert.equal(tabB.store.getState().auth.isAuthenticated, true)

      tabA1.sync.destroy()
      tabA2.sync.destroy()
      tabB.sync.destroy()
    } finally {
      await server.close()
    }
  })

  it('enforces multi-user data isolation and ownership guards across accounts', async () => {
    const sharedLS = createMemoryStorage()
    const ssA = createMemoryStorage()
    const FakeBC = createFakeBroadcastBus()

    const server = await createServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: 'custom',
      logLevel: 'error',
    })
    try {
      const { configureStore } = await import('@reduxjs/toolkit')
      const authMod = await server.ssrLoadModule('/src/store/authSlice.js')
      const monitorsMod = await server.ssrLoadModule('/src/store/monitorsSlice.js')
      const incidentsMod = await server.ssrLoadModule('/src/store/incidentsSlice.js')
      const { createMockSession, DEMO_USER_EMAIL } = await server.ssrLoadModule(
        '/src/services/authService.js'
      )
      const { getSharedMetrics } = await server.ssrLoadModule('/src/data/analyticsData.js')
      const { createAuthSyncController } = await server.ssrLoadModule('/src/services/authSync.js')

      const tab = buildSimulatedTab({
        configureStore,
        authMod,
        monitorsReducer: monitorsMod.default,
        incidentsReducer: incidentsMod.default,
        createAuthSyncController,
        localStorage: sharedLS,
        sessionStorage: ssA,
        FakeBC,
      })

      const demo = createMockSession({ email: DEMO_USER_EMAIL })
      const alice = createMockSession({ email: 'alice@gmail.com' })
      const bob = createMockSession({ email: 'bob@gmail.com' })

      // Demo account owns sample records
      tab.store.dispatch(authMod.login({ user: demo }))
      assert.equal(monitorsMod.selectMonitors(tab.store.getState()).length, 5)
      assert.equal(incidentsMod.selectIncidents(tab.store.getState()).length, 5)

      // Alice sees empty workspace before seeding & empty analytics
      tab.store.dispatch(authMod.login({ user: alice }))
      assert.equal(monitorsMod.selectMonitors(tab.store.getState()).length, 0)
      assert.equal(incidentsMod.selectIncidents(tab.store.getState()).length, 0)
      const aliceEmpty = getSharedMetrics(
        '7d',
        monitorsMod.selectMonitors(tab.store.getState()),
        incidentsMod.selectIncidents(tab.store.getState())
      )
      assert.equal(aliceEmpty.uptimeMetrics.formattedAverage, '—')
      assert.equal(aliceEmpty.checkMetrics.total, 0)

      // Alice adds monitor & incident
      tab.store.dispatch(
        monitorsMod.addMonitor({
          ownerId: alice.id,
          name: 'Alice API',
          url: 'https://alice.example.com/health',
        })
      )
      const aliceMonitor = monitorsMod.selectMonitors(tab.store.getState())[0]
      tab.store.dispatch(
        incidentsMod.addIncident({
          ownerId: alice.id,
          id: 'INC-ALICE-1',
          title: 'Alice spike',
          monitorId: aliceMonitor.id,
          monitorName: aliceMonitor.name,
          monitorUrl: aliceMonitor.url,
        })
      )

      // Bob cannot see or mutate Alice's records
      tab.store.dispatch(authMod.login({ user: bob }))
      assert.equal(monitorsMod.selectMonitors(tab.store.getState()).length, 0)
      assert.equal(incidentsMod.selectIncidents(tab.store.getState()).length, 0)
      tab.store.dispatch(monitorsMod.deleteMonitor({ id: aliceMonitor.id, ownerId: bob.id }))
      tab.store.dispatch(incidentsMod.resolveIncident({ id: 'INC-ALICE-1', ownerId: bob.id }))

      // Switch back to Alice -> records intact
      tab.store.dispatch(authMod.login({ user: alice }))
      assert.equal(monitorsMod.selectMonitors(tab.store.getState()).length, 1)
      assert.equal(incidentsMod.selectIncidents(tab.store.getState())[0].status, 'open')

      tab.sync.destroy()
    } finally {
      await server.close()
    }
  })
})
