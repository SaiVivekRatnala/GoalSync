import React, { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'

const NAV = [
  { id: 'dashboard', icon: '◈', label: 'Dashboard' },
  { id: 'tasks',     icon: '✦', label: 'Tasks' },
  { id: 'goals',     icon: '◎', label: 'Goals' },
  { id: 'calendar',  icon: '▦', label: 'Calendar' },
  { id: 'focus',     icon: '◉', label: 'Focus Mode' },
  { id: 'productivity', icon: '▲', label: 'Insights' },
  { id: 'reflection', icon: '◑', label: 'Reflection' },
  { id: 'backup',    icon: '⊞', label: 'Backup' },
]

export default function Sidebar({ page, onNavigate, user, onLogout }) {
  const { streak, theme, toggleTheme, tasks } = useApp()
  const [collapsed, setCollapsed] = useState(false)

  const todayDone = tasks.filter(t => t.completedAt && new Date(t.completedAt).toDateString() === new Date().toDateString()).length
  const todayPending = tasks.filter(t => t.status === 'pending' && t.dueDate === new Date().toISOString().split('T')[0]).length

  return (
    <div className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      {/* Logo */}
      <div style={{ padding: '18px 14px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10, justifyContent: collapsed ? 'center' : 'flex-start' }}>
        <div style={{ width: 34, height: 34, minWidth: 34, background: 'linear-gradient(135deg,#7c5cfc,#a78bfa)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13, color: '#fff', fontFamily: 'Syne,sans-serif', cursor: 'pointer', flexShrink: 0 }} onClick={() => setCollapsed(c => !c)}>GS</div>
        {!collapsed && <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: 'var(--text)', whiteSpace: 'nowrap' }}>GoalSync</span>}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 8px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV.map(n => (
          <div key={n.id} className={`nav-item${page === n.id ? ' active' : ''}`} onClick={() => onNavigate(n.id)} title={collapsed ? n.label : ''} style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}>
            <span style={{ fontSize: 16, minWidth: 20, textAlign: 'center', flexShrink: 0 }}>{n.icon}</span>
            {!collapsed && <span style={{ fontSize: 13, overflow: 'hidden', whiteSpace: 'nowrap' }}>{n.label}</span>}
          </div>
        ))}
      </nav>

      {/* Bottom */}
      {!collapsed && (
        <div style={{ padding: '10px 10px 14px', borderTop: '1px solid var(--border)' }}>
          {user && (
            <div className="sidebar-user">
              <div className="sidebar-user__avatar">{user.username?.slice(0, 1).toUpperCase()}</div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="sidebar-user__name">{user.username}</div>
                <div className="sidebar-user__meta">Signed in</div>
              </div>
            </div>
          )}
          <div className="streak-chip" style={{ marginBottom: 10 }}>
            <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 26, fontWeight: 800, color: 'var(--accent2)', lineHeight: 1 }}>{streak}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>🔥 Day Streak</div>
            {todayPending > 0 && <div style={{ fontSize: 10, color: 'var(--amber)', marginTop: 4 }}>⚡ {todayPending} left today</div>}
            {todayDone > 0 && <div style={{ fontSize: 10, color: 'var(--green)', marginTop: 2 }}>✓ {todayDone} done today</div>}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '0 2px' }}>
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>☀</span>
            <div onClick={toggleTheme} style={{ position: 'relative', width: 42, height: 23, background: theme === 'light' ? 'var(--accent-bg)' : 'var(--surface3)', borderRadius: 12, cursor: 'pointer', border: '1px solid var(--border)', transition: 'all .3s', flexShrink: 0 }}>
              <div style={{ position: 'absolute', left: theme === 'light' ? 21 : 2, top: 2, width: 17, height: 17, borderRadius: '50%', background: theme === 'light' ? 'var(--accent)' : 'var(--text3)', transition: 'left .3s', boxShadow: '0 1px 3px rgba(0,0,0,.3)' }} />
            </div>
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>🌙</span>
          </div>
          {onLogout && (
            <button className="btn btn-ghost" style={{ width: '100%', marginTop: 12, justifyContent: 'center' }} onClick={onLogout}>
              Sign out
            </button>
          )}
        </div>
      )}
    </div>
  )
}
