import React, { useState, useEffect } from 'react'
import { AppProvider, useApp } from './context/AppContext.jsx'
import Sidebar from './components/Sidebar.jsx'
import { ToastContainer, Spinner } from './components/UI.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Tasks from './pages/Tasks.jsx'
import Goals from './pages/Goals.jsx'
import CalendarPage from './pages/Calendar.jsx'
import FocusMode from './pages/FocusMode.jsx'
import Productivity from './pages/Productivity.jsx'
import { Reflection, Backup } from './pages/ReflectionBackup.jsx'
import { generateSeedData } from './utils/goalBreakdown.js'
import storage from './storage/db.js'

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  tasks: 'Tasks',
  goals: 'Goals & Planning',
  calendar: 'Calendar',
  focus: 'Focus Mode',
  productivity: 'Productivity Insights',
  reflection: 'Daily Reflection',
  backup: 'Backup & Restore',
}

function AppShell() {
  const { loading, tasks, saveTask, saveGoal, updateStreak } = useApp()
  const [page, setPage] = useState('dashboard')

  // Seed data for first run
  useEffect(() => {
    if (!loading && tasks.length === 0) {
      const seed = generateSeedData()
      seed.tasks.forEach(t => saveTask(t))
      seed.goals.forEach(g => saveGoal(g))
    }
    if (!loading) updateStreak()
  }, [loading])

  if (loading) return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--accent2)' }}>GoalSync</div>
      <Spinner />
    </div>
  )

  const pages = {
    dashboard: <Dashboard onNavigate={setPage} />,
    tasks: <Tasks onNavigate={setPage} />,
    goals: <Goals />,
    calendar: <CalendarPage />,
    focus: <FocusMode onNavigate={setPage} />,
    productivity: <Productivity />,
    reflection: <Reflection />,
    backup: <Backup />,
  }

  return (
    <div className="app-shell">
      <Sidebar page={page} onNavigate={setPage} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)' }}>
        {/* Top bar */}
        <div style={{ height: 56, minHeight: 56, background: 'var(--bg2)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 12 }}>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 17, fontWeight: 700, flex: 1, color: 'var(--text)' }}>{PAGE_TITLES[page]}</h1>
          <div style={{ fontSize: 11, color: 'var(--text3)' }}>{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
        </div>
        {/* Content */}
        <div className="scrollable" style={{ flex: 1, padding: '20px 24px', overflowY: 'auto' }}>
          {pages[page] || pages.dashboard}
        </div>
      </div>
      <ToastContainer />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}
