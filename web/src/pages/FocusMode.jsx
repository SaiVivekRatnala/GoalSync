import React, { useState, useEffect, useRef } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { TaskItem } from '../components/TaskModal.jsx'
import { SectionHeader, Card, PriorityTag } from '../components/UI.jsx'
import notifications from '../services/notifications.js'

export default function FocusMode({ onNavigate }) {
  const { tasks, focusTask, setFocusTask, toggleTask, addToast } = useApp()
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [session, setSession] = useState('focus') // focus | break
  const intervalRef = useRef(null)

  const total = focusTask?.estimatedTime ? parseInt(focusTask.estimatedTime) * 60 : 1500 // 25 min default
  const breakDuration = 300 // 5 min break
  const currentTotal = session === 'focus' ? total : breakDuration
  const remaining = Math.max(0, currentTotal - elapsed)
  const mins = String(Math.floor(remaining / 60)).padStart(2, '0')
  const secs = String(remaining % 60).padStart(2, '0')
  const pct = elapsed / currentTotal
  const circumference = 2 * Math.PI * 90

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setElapsed(e => {
          if (e + 1 >= currentTotal) {
            clearInterval(intervalRef.current)
            setRunning(false)
            if (session === 'focus') {
              notifications.showNotification('🎉 Focus session complete!', { body: 'Time for a break.' })
              addToast('Session Complete', '🎉 Great work! Take a 5-min break.', 'success')
              setSession('break')
              setElapsed(0)
            } else {
              notifications.showNotification('⏰ Break over!', { body: 'Ready to focus again?' })
              addToast('Break Over', 'Ready for another session?', 'info')
              setSession('focus')
              setElapsed(0)
            }
            return 0
          }
          return e + 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running, session, currentTotal])

  function handleComplete() {
    if (!focusTask) return
    toggleTask(focusTask.id)
    addToast('Task Completed', '🎉 ' + focusTask.title, 'success')
    setRunning(false)
    setElapsed(0)
    setFocusTask(null)
  }

  function handleExit() {
    setRunning(false)
    setElapsed(0)
    setFocusTask(null)
  }

  const pendingTasks = tasks.filter(t => t.status === 'pending')

  if (!focusTask) {
    return (
      <div>
        <SectionHeader title="Focus Mode" subtitle="Select a task to start a deep work session" />
        <Card style={{ maxWidth: 600 }}>
          {pendingTasks.length === 0
            ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text3)' }}>No pending tasks. Add tasks first!</div>
            : pendingTasks.map(t => (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface2)', marginBottom: 8, cursor: 'pointer', transition: 'all .2s' }}
                onClick={() => setFocusTask(t)}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{t.title}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                    <PriorityTag priority={t.priority} />
                    {t.estimatedTime && <span style={{ fontSize: 11, color: 'var(--text3)' }}>⏱ {t.estimatedTime} min</span>}
                  </div>
                </div>
                <button className="btn btn-sm btn-primary">Focus →</button>
              </div>
            ))
          }
        </Card>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 120px)', padding: 40 }}>
      {/* Session type badge */}
      <div style={{ background: session === 'focus' ? 'var(--accent-bg)' : 'var(--green-bg)', color: session === 'focus' ? 'var(--accent2)' : 'var(--green)', padding: '4px 16px', borderRadius: 20, fontSize: 12, fontWeight: 600, marginBottom: 32, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
        {session === 'focus' ? '● Deep Focus' : '☕ Break Time'}
      </div>

      {/* SVG ring */}
      <div style={{ position: 'relative', width: 220, height: 220, marginBottom: 28 }}>
        <svg width="220" height="220" viewBox="0 0 220 220" className="focus-ring-svg" style={{ position: 'absolute', inset: 0 }}>
          <circle cx="110" cy="110" r="90" fill="none" stroke="var(--surface3)" strokeWidth="8" />
          <circle cx="110" cy="110" r="90" fill="none"
            stroke={session === 'focus' ? 'var(--accent)' : 'var(--green)'}
            strokeWidth="8" strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - circumference * Math.min(pct, 1)}
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 42, fontWeight: 800, color: 'var(--text)', lineHeight: 1, letterSpacing: '-1px' }}>{mins}:{secs}</div>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '1px' }}>{running ? 'Focusing...' : 'Paused'}</div>
        </div>
      </div>

      {/* Task name */}
      <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 700, textAlign: 'center', maxWidth: 440, marginBottom: 6, color: 'var(--text)' }}>{focusTask.title}</div>
      {focusTask.description && <div style={{ fontSize: 14, color: 'var(--text2)', textAlign: 'center', maxWidth: 400, marginBottom: 28, lineHeight: 1.5 }}>{focusTask.description}</div>}

      {/* Progress bar */}
      <div style={{ width: 320, height: 6, background: 'var(--surface3)', borderRadius: 3, overflow: 'hidden', marginBottom: 32 }}>
        <div style={{ height: '100%', borderRadius: 3, background: session === 'focus' ? 'linear-gradient(90deg,var(--accent),var(--accent2))' : 'linear-gradient(90deg,var(--green),#5effda)', width: `${Math.min(pct * 100, 100)}%`, transition: 'width .5s ease' }} />
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <button className="btn btn-primary" style={{ padding: '12px 36px', fontSize: 15, minWidth: 130 }} onClick={() => setRunning(r => !r)}>
          {running ? '⏸ Pause' : '▶ Start'}
        </button>
        <button className="btn" onClick={() => { setElapsed(0); setRunning(false) }}>↺ Reset</button>
        {session === 'focus' && <button className="btn" style={{ color: 'var(--green)', borderColor: 'var(--green)' }} onClick={handleComplete}>✓ Complete</button>}
        <button className="btn btn-ghost" onClick={handleExit}>✕ Exit</button>
      </div>

      <div style={{ fontSize: 12, color: 'var(--text3)', display: 'flex', gap: 16 }}>
        {focusTask.estimatedTime && <span>Est: {focusTask.estimatedTime} min</span>}
        <span>Priority: {focusTask.priority}</span>
        {focusTask.dueDate && <span>Due: {focusTask.dueDate}</span>}
      </div>
    </div>
  )
}
