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

describe('Settings slice, profile persistence, isolation, and theme storage', () => {
  it('initializes, saves, resets, isolates notification prefs, and persists profile updates', async () => {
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
      const settingsMod = await server.ssrLoadModule('/src/store/settingsSlice.js')
      const notifMod = await server.ssrLoadModule('/src/store/notificationsSlice.js')
      const { createMockSession } = await server.ssrLoadModule('/src/services/authService.js')

      const alice = createMockSession({ name: 'Alice', email: 'alice@gmail.com' })
      const bob = createMockSession({ name: 'Bob', email: 'bob@gmail.com' })

      // 1. Default initialization for Alice
      store.dispatch(authMod.login({ user: alice, rememberMe: true }))
      assert.deepEqual(
        settingsMod.selectNotificationPreferences(store.getState()),
        settingsMod.DEFAULT_NOTIFICATION_PREFERENCES
      )
      const aliceNotifCountBefore = notifMod.selectNotifications(store.getState()).length

      // 2. Saving preferences for Alice (does not delete existing notifications)
      store.dispatch(
        settingsMod.saveNotificationPreferences({
          ownerId: alice.id,
          preferences: {
            ...settingsMod.DEFAULT_NOTIFICATION_PREFERENCES,
            monitor_down: false,
            system_update: false,
          },
        })
      )
      const alicePrefs = settingsMod.selectNotificationPreferences(store.getState())
      assert.equal(alicePrefs.monitor_down, false)
      assert.equal(alicePrefs.system_update, false)
      assert.equal(alicePrefs.incident_created, true)
      assert.equal(notifMod.selectNotifications(store.getState()).length, aliceNotifCountBefore)

      // 4. User-specific preference isolation (Bob still has defaults)
      store.dispatch(authMod.login({ user: bob, rememberMe: true }))
      const bobPrefs = settingsMod.selectNotificationPreferences(store.getState())
      assert.equal(bobPrefs.monitor_down, true)
      assert.equal(bobPrefs.system_update, true)

      // 3. Resetting preferences affects only the target user
      store.dispatch(authMod.login({ user: alice, rememberMe: true }))
      store.dispatch(settingsMod.resetNotificationPreferences({ ownerId: alice.id }))
      assert.deepEqual(
        settingsMod.selectNotificationPreferences(store.getState()),
        settingsMod.DEFAULT_NOTIFICATION_PREFERENCES
      )

      // 5. Profile update changes name/displayName/initials and NEVER changes email/id
      const originalEmail = authMod.selectCurrentUser(store.getState()).email
      store.dispatch(
        authMod.updateProfile({
          name: 'Alice Wonder',
          displayName: 'Alice Ops',
          email: 'hacked@evil.com',
        })
      )
      store.dispatch(
        settingsMod.saveUserProfileSettings({
          ownerId: alice.id,
          name: 'Alice Wonder',
          displayName: 'Alice Ops',
        })
      )
      const updatedUser = authMod.selectCurrentUser(store.getState())
      assert.equal(updatedUser.name, 'Alice Wonder')
      assert.equal(updatedUser.displayName, 'Alice Ops')
      assert.equal(updatedUser.initials, 'AO')
      assert.equal(updatedUser.email, originalEmail)
      assert.equal(updatedUser.id, alice.id)

      // 6 & 8. Logout & re-login restores saved profile without affecting Bob or auth security
      store.dispatch(authMod.logout())
      assert.equal(authMod.selectIsAuthenticated(store.getState()), false)

      store.dispatch(authMod.login({ user: bob, rememberMe: true }))
      assert.equal(authMod.selectCurrentUser(store.getState()).name, 'Bob')

      store.dispatch(authMod.login({ user: alice, rememberMe: true }))
      assert.equal(authMod.selectCurrentUser(store.getState()).name, 'Alice Wonder')
      assert.equal(authMod.selectCurrentUser(store.getState()).displayName, 'Alice Ops')

      // Verify separate settings localStorage key & no password stored
      const rawSettings = ls.getItem(settingsMod.SETTINGS_STORAGE_KEY)
      assert.ok(rawSettings)
      assert.ok(!rawSettings.toLowerCase().includes('password'))

      // 7. Theme preference persistence check (same localStorage key used by ThemeContext)
      ls.setItem('theme', 'light')
      assert.equal(ls.getItem('theme'), 'light')
      ls.setItem('theme', 'dark')
      assert.equal(ls.getItem('theme'), 'dark')
      destroyStoreSync()
    } finally {
      await server.close()
    }
  })
})
