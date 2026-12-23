import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import {
  AlertTriangle,
  ChartNoAxesCombined,
  Bell,
  Settings,
} from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import Dashboard from '../pages/Dashboard'
import Monitors from '../pages/Monitors'
import SectionView from '../pages/SectionView'

function AuthPlaceholder({ title }) {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Authentication view coming soon.
        </p>
      </div>
    </div>
  )
}

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Main Application Layout */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/monitors" element={<Monitors />} />
          <Route
            path="/incidents"
            element={
              <SectionView
                title="Incidents"
                description="Track downtime events, timelines, and AI-powered root cause explanations."
                icon={AlertTriangle}
                emptyTitle="No active incidents connected yet"
                emptyDescription="Detected outages and automated post-mortems will be listed here with full resolution timelines."
                actionLabel="Back to Dashboard"
              />
            }
          />
          <Route
            path="/analytics"
            element={
              <SectionView
                title="Analytics"
                description="Inspect historical uptime percentages, p95 response times, and SLA reports."
                icon={ChartNoAxesCombined}
                emptyTitle="Historical analytics coming soon"
                emptyDescription="Connect live check records to explore latency distributions, availability trends, and exportable reports."
                actionLabel="Back to Dashboard"
              />
            }
          />
          <Route
            path="/notifications"
            element={
              <SectionView
                title="Notifications"
                description="Manage alert rules and notification channels across email, Slack, and webhooks."
                icon={Bell}
                emptyTitle="Alert channels not configured"
                emptyDescription="Set up instant alerts so your team is notified the moment an endpoint degrades or goes offline."
                actionLabel="Back to Dashboard"
              />
            }
          />
          <Route
            path="/settings"
            element={
              <SectionView
                title="Settings"
                description="Customize workspace preferences, theme, team access, and API configuration."
                icon={Settings}
                emptyTitle="Workspace settings"
                emptyDescription="Use the theme toggle in the top header to switch between dark and light modes. Additional workspace options can be wired here."
                actionLabel="Back to Dashboard"
              />
            }
          />
        </Route>

        {/* Authentication Pages */}
        <Route path="/login" element={<AuthPlaceholder title="Sign in to PulseCheck" />} />
        <Route path="/register" element={<AuthPlaceholder title="Create your account" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter
