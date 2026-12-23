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

describe('Notifications slice, selectors, isolation, and persistence', () => {
  it('supports add, mark read, mark all read, delete, and safe target resolution', async () => {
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
      const notifMod = await server.ssrLoadModule('/src/store/notificationsSlice.js')
      const monitorsMod = await server.ssrLoadModule('/src/store/monitorsSlice.js')
      const incidentsMod = await server.ssrLoadModule('/src/store/incidentsSlice.js')
      const authMod = await server.ssrLoadModule('/src/store/authSlice.js')
      const { createMockSession, DEMO_USER_EMAIL } = await server.ssrLoadModule(
        '/src/services/authService.js'
      )
      const { formatRelativeTime, resolveNotificationTarget } = await server.ssrLoadModule(
        '/src/data/notificationsData.js'
      )

      const store = configureStore({
        reducer: {
          auth: authMod.default,
          monitors: monitorsMod.default,
          incidents: incidentsMod.default,
          notifications: notifMod.default,
        },
      })

      let prevNotifs = store.getState().notifications.items
      store.subscribe(() => {
        const curr = store.getState().notifications.items
        if (curr !== prevNotifs) {
          prevNotifs = curr
          ls.setItem(notifMod.NOTIFICATIONS_STORAGE_KEY, JSON.stringify(curr))
        }
      })

      const demo = createMockSession({ email: DEMO_USER_EMAIL })
      const alice = createMockSession({ email: 'alice@gmail.com' })

      // Signed out -> 0 visible notifications
      assert.equal(notifMod.selectNotifications(store.getState()).length, 0)
      assert.equal(notifMod.selectUnreadNotificationCount(store.getState()), 0)

      // Demo user sees 6 seeded notifications (3 unread) covering all 6 types
      store.dispatch(authMod.login({ user: demo }))
      const initialDemo = notifMod.selectNotifications(store.getState())
      assert.equal(initialDemo.length, 6)
      assert.equal(notifMod.selectUnreadNotificationCount(store.getState()), 3)
      const types = new Set(initialDemo.map((n) => n.type))
      for (const expectedType of [
        'monitor_down',
        'monitor_recovered',
        'performance_degradation',
        'incident_created',
        'incident_resolved',
        'system_update',
      ]) {
        assert.ok(types.has(expectedType), `missing type ${expectedType}`)
      }

      // Alice sees empty notifications (isolated from demo)
      store.dispatch(authMod.login({ user: alice }))
      assert.equal(notifMod.selectNotifications(store.getState()).length, 0)

      // Alice adds a notification
      store.dispatch(
        notifMod.addNotification({
          ownerId: alice.id,
          id: 'ntf-alice-1',
          type: 'monitor_down',
          title: 'Alice API unreachable',
          description: 'Connection refused',
        })
      )
      assert.equal(notifMod.selectUnreadNotificationCount(store.getState()), 1)

      // Switch to demo -> Alice's notification not visible; demo cannot mark/delete Alice's
      store.dispatch(authMod.login({ user: demo }))
      const monitorsBefore = monitorsMod.selectMonitors(store.getState()).length
      const incidentsBefore = incidentsMod.selectIncidents(store.getState()).length

      store.dispatch(notifMod.markNotificationAsRead({ id: 'ntf-alice-1', ownerId: demo.id }))
      store.dispatch(notifMod.deleteNotification({ id: 'ntf-alice-1', ownerId: demo.id }))

      // Demo marks single notification as read & deletes another
      store.dispatch(notifMod.markNotificationAsRead({ id: 'ntf-101', ownerId: demo.id }))
      assert.equal(notifMod.selectUnreadNotificationCount(store.getState()), 2)

      store.dispatch(notifMod.markAllNotificationsAsRead({ ownerId: demo.id }))
      assert.equal(notifMod.selectUnreadNotificationCount(store.getState()), 0)

      store.dispatch(notifMod.deleteNotification({ id: 'ntf-106', ownerId: demo.id }))
      assert.equal(notifMod.selectNotifications(store.getState()).length, 5)

      // Verify monitors and incidents were completely untouched
      assert.equal(monitorsMod.selectMonitors(store.getState()).length, monitorsBefore)
      assert.equal(incidentsMod.selectIncidents(store.getState()).length, incidentsBefore)

      // Verify separate localStorage persistence and that Alice's record stayed intact & unread
      const persisted = JSON.parse(ls.getItem(notifMod.NOTIFICATIONS_STORAGE_KEY))
      assert.ok(persisted.find((n) => n.id === 'ntf-alice-1' && n.read === false))
      assert.equal(ls.getItem(monitorsMod.MONITORS_STORAGE_KEY), null)
      assert.equal(ls.getItem(incidentsMod.INCIDENTS_STORAGE_KEY), null)

      // Target resolution handles valid incident, valid monitor, deleted references, and null
      const liveMonitors = monitorsMod.selectMonitors(store.getState())
      const liveIncidents = incidentsMod.selectIncidents(store.getState())
      assert.equal(
        resolveNotificationTarget(
          { relatedIncidentId: 'INC-105', relatedMonitorId: 'mon-webhook' },
          liveMonitors,
          liveIncidents
        ).to,
        '/incidents/INC-105'
      )
      assert.equal(
        resolveNotificationTarget(
          { relatedIncidentId: 'INC-MISSING', relatedMonitorId: 'mon-api' },
          liveMonitors,
          liveIncidents
        ).to,
        '/monitors'
      )
      assert.equal(
        resolveNotificationTarget(
          { relatedIncidentId: 'INC-MISSING', relatedMonitorId: 'mon-missing' },
          liveMonitors,
          liveIncidents
        ),
        null
      )

      // Relative time formatting
      const base = new Date('2026-12-23T12:00:00.000Z').getTime()
      assert.equal(formatRelativeTime('2026-12-23T11:59:30.000Z', base), 'Just now')
      assert.equal(formatRelativeTime('2026-12-23T11:58:00.000Z', base), '2 minutes ago')
      assert.equal(formatRelativeTime('2026-12-23T09:00:00.000Z', base), '3 hours ago')
      assert.equal(formatRelativeTime('2026-12-22T12:00:00.000Z', base), 'Yesterday')
    } finally {
      await server.close()
    }
  })
})
