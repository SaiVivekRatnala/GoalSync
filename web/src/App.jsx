import React, { useState, useEffect, useRef } from 'react'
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
import { getCurrentSession, registerAccount, signIn, signOut } from './services/auth.js'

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

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('signin')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')

    try {
      const user = mode === 'signin'
        ? await signIn(username, password)
        : await registerAccount(username, password)
      onAuthenticated(user)
    } catch (err) {
      setError(err?.message || 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-hero">
        <div className="hero-kicker">Private workspace</div>
        <h1 className="hero-title">Sign in to your GoalSync space.</h1>
        <p className="hero-copy">Create a username and password to unlock your personal dashboard, goals, reflections, and backups on this browser.</p>
        <div className="auth-features">
          <div>• Tasks, goals, and reflections stay local on this device</div>
          <div>• Create a separate workspace for each username</div>
          <div>• Sign in again anytime to restore the same data</div>
        </div>
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-card__header">
          <div>
            <div className="auth-card__eyebrow">GoalSync account</div>
            <h2>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
            {mode === 'signin' ? 'New here?' : 'Have an account?'}
          </button>
        </div>

        <label className="auth-field">
          <span>Username</span>
          <input
            className="form-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter a username"
            autoComplete="username"
          />
        </label>

        <label className="auth-field">
          <span>Password</span>
          <input
            className="form-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter a password"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          />
        </label>

        <div className="auth-note">Use at least 3 characters for the username and 6 characters for the password.</div>

        {error && <div className="auth-error">{error}</div>}

        <button className="btn btn-primary auth-submit" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign In' : 'Create Account'}
        </button>
      </form>
    </div>
  )
}

function AppShell({ user, onLogout }) {
  const { loading, tasks, goals, reflections, seeded, saveTask, saveGoal, updateStreak, setSeeded } = useApp()
  const [page, setPage] = useState('dashboard')
  const seedLock = useRef(false)

  // Seed data for first run
  useEffect(() => {
    if (loading) return

    updateStreak()

    if (!seeded && !seedLock.current && tasks.length === 0 && goals.length === 0 && reflections.length === 0) {
      seedLock.current = true
      const seed = generateSeedData()
      Promise.all([
        ...seed.tasks.map((task) => saveTask(task)),
        ...seed.goals.map((goal) => saveGoal(goal)),
      ]).then(async () => {
        await storage.setSetting('seeded', true)
        setSeeded(true)
        seedLock.current = false
      }).catch((error) => {
        console.error('Failed to seed demo data:', error)
        seedLock.current = false
      })
    }
  }, [loading, tasks.length, goals.length, reflections.length, seeded, saveTask, saveGoal, updateStreak, setSeeded])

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
      <Sidebar page={page} onNavigate={setPage} user={user} onLogout={onLogout} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)' }}>
        {/* Top bar */}
        <div style={{ height: 56, minHeight: 56, background: 'var(--bg2)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 12 }}>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 17, fontWeight: 700, flex: 1, color: 'var(--text)' }}>{PAGE_TITLES[page]}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>Hello, {user?.username}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
          </div>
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
  const [sessionUser, setSessionUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    const current = getCurrentSession()
    setSessionUser(current)
    setAuthLoading(false)
  }, [])

  function handleLogout() {
    signOut()
    setSessionUser(null)
  }

  if (authLoading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--accent2)' }}>GoalSync</div>
        <Spinner />
      </div>
    )
  }

  if (!sessionUser) {
    return <AuthScreen onAuthenticated={setSessionUser} />
  }

  return (
    <AppProvider>
      <AppShell user={sessionUser} onLogout={handleLogout} />
    </AppProvider>
  )
}
