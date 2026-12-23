import { createSlice } from '@reduxjs/toolkit'
import { MONITORS } from '../data/monitoringData'

const initialState = {
  items: MONITORS,
}

const monitorsSlice = createSlice({
  name: 'monitors',
  initialState,
  reducers: {
    addMonitor: (state, action) => {
      const { name, url, interval, method } = action.payload
      const newMonitor = {
        id: `mon-${Date.now()}`,
        name: name.trim(),
        url: url.trim(),
        method: method || 'GET',
        status: 'operational',
        previousStatus: 'operational',
        uptime: '100.00%',
        latencyMs: 0,
        latency: 'Pending',
        interval: Number(interval) || 5,
        lastChecked: 'Just added',
        ticks: Array.from({ length: 24 }, () => 'up'),
      }
      state.items.unshift(newMonitor)
    },
    updateMonitor: (state, action) => {
      const { id, name, url, interval, method } = action.payload
      const monitor = state.items.find((item) => item.id === id)
      if (monitor) {
        monitor.name = name.trim()
        monitor.url = url.trim()
        monitor.interval = Number(interval) || monitor.interval
        monitor.method = method || monitor.method
      }
    },
    toggleMonitorStatus: (state, action) => {
      const monitor = state.items.find((item) => item.id === action.payload)
      if (!monitor) return

      if (monitor.status === 'paused') {
        const restored =
          monitor.previousStatus && monitor.previousStatus !== 'paused'
            ? monitor.previousStatus
            : 'operational'
        monitor.status = restored
        monitor.lastChecked = 'Just resumed'
        monitor.latency = monitor.previousLatency || 'Pending'
        monitor.latencyMs = monitor.previousLatencyMs ?? null
        if (monitor.uptime === '—') {
          monitor.uptime = '100.00%'
        }
        monitor.ticks =
          monitor.previousTicks || monitor.ticks.map((tick) => (tick === 'paused' ? 'up' : tick))
      } else {
        monitor.previousStatus = monitor.status
        monitor.previousLatency = monitor.latency
        monitor.previousLatencyMs = monitor.latencyMs
        monitor.previousTicks = monitor.ticks
        monitor.status = 'paused'
        monitor.lastChecked = 'Paused'
        monitor.latency = '—'
        monitor.latencyMs = null
        monitor.ticks = monitor.ticks.map(() => 'paused')
      }
    },
    deleteMonitor: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
  },
})

export const {
  addMonitor,
  updateMonitor,
  toggleMonitorStatus,
  deleteMonitor,
} = monitorsSlice.actions

export const selectMonitors = (state) => state.monitors.items

export default monitorsSlice.reducer
