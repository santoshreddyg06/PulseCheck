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

describe('Per-user demo data initialization & isolation', () => {
  it('seeds independent datasets on login/register, prevents duplicates, preserves updates, and resolves references', async () => {
    const ls = createMemoryStorage()
    const ss = createMemoryStorage()
    globalThis.window = {
      localStorage: ls,
      sessionStorage: ss,
      addEventListener: () => {},
      removeEventListener: () => {},
    }

    const server = await createServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: 'custom',
      logLevel: 'error',
    })
    try {
      const { store, destroyStoreSync } = await server.ssrLoadModule('/src/store/store.js')
      const authMod = await server.ssrLoadModule('/src/store/authSlice.js')
      const monitorsMod = await server.ssrLoadModule('/src/store/monitorsSlice.js')
      const incidentsMod = await server.ssrLoadModule('/src/store/incidentsSlice.js')
      const notifMod = await server.ssrLoadModule('/src/store/notificationsSlice.js')
      const seedMod = await server.ssrLoadModule('/src/services/userSeedService.js')
      const { createMockSession } = await server.ssrLoadModule('/src/services/authService.js')
      const { resolveNotificationTarget } = await server.ssrLoadModule('/src/data/notificationsData.js')
      const { resolveIncidentMonitor } = await server.ssrLoadModule('/src/data/monitoringData.js')
      const { getSharedMetrics } = await server.ssrLoadModule('/src/data/analyticsData.js')

      const alice = createMockSession({ name: 'Alice', email: 'alice@gmail.com' })
      const bob = createMockSession({ name: 'Bob', email: 'bob@gmail.com' })

      // 1. First login initializes demo data for Alice
      store.dispatch(authMod.login({ user: alice, rememberMe: true }))
      const aliceMonitors = monitorsMod.selectMonitors(store.getState())
      const aliceIncidents = incidentsMod.selectIncidents(store.getState())
      const aliceNotifs = notifMod.selectNotifications(store.getState())

      assert.equal(aliceMonitors.length, 5)
      assert.equal(aliceIncidents.length, 5)
      assert.equal(aliceNotifs.length, 6)
      assert.equal(notifMod.selectUnreadNotificationCount(store.getState()), 3)
      assert.ok(aliceMonitors.every((m) => m.ownerId === alice.id))
      assert.ok(aliceIncidents.every((i) => i.ownerId === alice.id))
      assert.ok(aliceNotifs.every((n) => n.ownerId === alice.id))

      // 6 seeded notification types present
      const types = new Set(aliceNotifs.map((n) => n.type))
      for (const expected of [
        'monitor_down',
        'monitor_recovered',
        'performance_degradation',
        'incident_created',
        'incident_resolved',
        'system_update',
      ]) {
        assert.ok(types.has(expected), `missing notification type: ${expected}`)
      }

      // 9. Notification & incident relationships resolve to Alice's OWN cloned IDs
      const aliceIncCreated = aliceNotifs.find((n) => n.type === 'incident_created')
      const resolvedTarget = resolveNotificationTarget(aliceIncCreated, aliceMonitors, aliceIncidents)
      assert.ok(resolvedTarget?.to?.startsWith('/incidents/INC-105-'))
      const aliceInc104 = aliceIncidents.find((i) => i.id.startsWith('INC-104-'))
      const resolvedMonitor = resolveIncidentMonitor(aliceInc104, aliceMonitors)
      assert.equal(resolvedMonitor.isDeleted, false)
      assert.equal(resolvedMonitor.name, 'Auth Service')
      const aliceAuthMonitor = aliceMonitors.find((m) => m.name === 'Auth Service')
      assert.ok(aliceAuthMonitor.issue.includes(aliceInc104.id))

      // 2. Registration initializes independent dataset for Bob
      store.dispatch(authMod.register({ user: bob }))
      const bobMonitors = monitorsMod.selectMonitors(store.getState())
      const bobIncidents = incidentsMod.selectIncidents(store.getState())
      const bobNotifs = notifMod.selectNotifications(store.getState())

      assert.equal(bobMonitors.length, 5)
      assert.equal(bobIncidents.length, 5)
      assert.equal(bobNotifs.length, 6)
      assert.notEqual(aliceMonitors[0].id, bobMonitors[0].id)
      assert.notEqual(aliceIncidents[0].id, bobIncidents[0].id)
      assert.notEqual(aliceNotifs[0].id, bobNotifs[0].id)

      // 5, 6, 7. Alice modifies monitor, incident, and notifications -> Bob unaffected
      store.dispatch(authMod.login({ user: alice, rememberMe: true }))
      const aliceTargetMonitor = aliceMonitors[0]
      const aliceTargetIncident = aliceIncidents.find((i) => i.status === 'open')
      const aliceTargetNotif = aliceNotifs.find((n) => !n.read)

      store.dispatch(
        monitorsMod.updateMonitor({
          id: aliceTargetMonitor.id,
          ownerId: alice.id,
          name: 'Alice Custom Auth',
          url: aliceTargetMonitor.url,
        })
      )
      store.dispatch(
        incidentsMod.resolveIncident({
          id: aliceTargetIncident.id,
          ownerId: alice.id,
          resolution: 'Alice fixed it',
        })
      )
      store.dispatch(
        notifMod.markAllNotificationsAsRead({ ownerId: alice.id })
      )
      store.dispatch(
        notifMod.deleteNotification({ id: aliceTargetNotif.id, ownerId: alice.id })
      )

      // 3. Re-running initialization for Alice must NOT duplicate or reset read states
      const reseedResult = seedMod.ensureUserDemoData({
        store,
        userId: alice.id,
        seedActions: {
          seedMonitors: monitorsMod.seedMonitors,
          seedIncidents: incidentsMod.seedIncidents,
          seedNotifications: notifMod.seedNotifications,
        },
        localStorageRef: ls,
      })
      assert.deepEqual(reseedResult, {
        seededMonitors: false,
        seededIncidents: false,
        seededNotifications: false,
      })
      assert.equal(monitorsMod.selectMonitors(store.getState()).length, 5)
      assert.equal(notifMod.selectNotifications(store.getState()).length, 5)
      assert.equal(notifMod.selectUnreadNotificationCount(store.getState()), 0)

      // Verify Bob's dataset is completely untouched
      store.dispatch(authMod.login({ user: bob, rememberMe: true }))
      assert.ok(
        monitorsMod.selectMonitors(store.getState()).every((m) => m.name !== 'Alice Custom Auth')
      )
      assert.equal(notifMod.selectNotifications(store.getState()).length, 6)
      assert.equal(notifMod.selectUnreadNotificationCount(store.getState()), 3)
      assert.equal(incidentsMod.selectIncidentStats(store.getState()).active, 2)

      // 10. Dashboard / Analytics shared metrics match each account
      const bobMetrics = getSharedMetrics(
        '7d',
        monitorsMod.selectMonitors(store.getState()),
        incidentsMod.selectIncidents(store.getState())
      )
      assert.equal(bobMetrics.incidentStats.active, 2)
      assert.equal(bobMetrics.monitorStats.total, 5)

      store.dispatch(authMod.login({ user: alice, rememberMe: true }))
      const aliceMetrics = getSharedMetrics(
        '7d',
        monitorsMod.selectMonitors(store.getState()),
        incidentsMod.selectIncidents(store.getState())
      )
      assert.equal(aliceMetrics.incidentStats.active, 1)

      // 8 & 11. Logout & log back in preserves Alice's exact persisted state
      store.dispatch(authMod.logout())
      assert.equal(monitorsMod.selectMonitors(store.getState()).length, 0)
      assert.equal(notifMod.selectNotifications(store.getState()).length, 0)

      store.dispatch(authMod.login({ user: alice, rememberMe: true }))
      assert.equal(
        monitorsMod.selectMonitors(store.getState()).find((m) => m.id === aliceTargetMonitor.id).name,
        'Alice Custom Auth'
      )
      assert.equal(notifMod.selectUnreadNotificationCount(store.getState()), 0)
      assert.equal(notifMod.selectNotifications(store.getState()).length, 5)

      // Verify separate localStorage keys all populated
      assert.ok(ls.getItem(monitorsMod.MONITORS_STORAGE_KEY))
      assert.ok(ls.getItem(incidentsMod.INCIDENTS_STORAGE_KEY))
      assert.ok(ls.getItem(notifMod.NOTIFICATIONS_STORAGE_KEY))
      assert.ok(ls.getItem(seedMod.SEEDED_USERS_STORAGE_KEY))
      destroyStoreSync()
    } finally {
      await server.close()
    }
  })

  it('recovers partial initialization without duplicating existing slices', async () => {
    const ls = createMemoryStorage()
    const ss = createMemoryStorage()
    globalThis.window = {
      localStorage: ls,
      sessionStorage: ss,
      addEventListener: () => {},
      removeEventListener: () => {},
    }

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
      const notifMod = await server.ssrLoadModule('/src/store/notificationsSlice.js')
      const seedMod = await server.ssrLoadModule('/src/services/userSeedService.js')
      const { createMockSession } = await server.ssrLoadModule('/src/services/authService.js')

      const charlie = createMockSession({ email: 'charlie@gmail.com' })
      // Simulate a legacy user who already has 1 custom monitor, no marker, no notifications
      const store = configureStore({
        reducer: {
          auth: authMod.default,
          monitors: monitorsMod.default,
          incidents: incidentsMod.default,
          notifications: notifMod.default,
        },
      })
      store.dispatch(authMod.login({ user: charlie }))
      store.dispatch(
        monitorsMod.addMonitor({
          ownerId: charlie.id,
          name: 'Charlie Custom Service',
          url: 'https://charlie.test',
        })
      )

      const res = seedMod.ensureUserDemoData({
        store,
        userId: charlie.id,
        seedActions: {
          seedMonitors: monitorsMod.seedMonitors,
          seedIncidents: incidentsMod.seedIncidents,
          seedNotifications: notifMod.seedNotifications,
        },
        localStorageRef: ls,
      })

      assert.equal(res.seededMonitors, false)
      assert.equal(res.seededIncidents, true)
      assert.equal(res.seededNotifications, true)
      assert.equal(monitorsMod.selectMonitors(store.getState()).length, 1)
      assert.equal(monitorsMod.selectMonitors(store.getState())[0].name, 'Charlie Custom Service')
      assert.equal(notifMod.selectNotifications(store.getState()).length, 6)
    } finally {
      await server.close()
    }
  })
})
