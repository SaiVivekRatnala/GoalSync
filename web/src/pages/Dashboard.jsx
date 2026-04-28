import React, { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useTaskStats, useGoalStats } from '../hooks/useGoalSync.js'
import { StatCard, Card, CardHeader, EmptyState, ProgressBar } from '../components/UI.jsx'
import { TaskItem, TaskModal } from '../components/TaskModal.jsx'

export default function Dashboard({ onNavigate }) {
  const { tasks, goals, exportData, streak, setFocusTask } = useApp()
  const stats = useTaskStats()
  const goalStats = useGoalStats()
  const [editTask, setEditTask] = useState(null)
  const [showNew, setShowNew] = useState(false)

  const today = new Date().toISOString().split('T')[0]
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const todayTasks = tasks.filter(t => !t.dueDate || t.dueDate === today).slice(0, 6)
  const upcoming = tasks.filter(t => t.status === 'pending' && t.dueDate && t.dueDate > today).sort((a,b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5)
  const activeGoals = goals.filter(g => g.progress < 100).slice(0, 3)
  const maxBar = Math.max(1, ...stats.last7.map(d => d.count))

  return (
    <div>
      <div className="dashboard-hero" style={{ marginBottom: 20 }}>
        <div style={{ maxWidth: 560 }}>
          <div className="hero-kicker">Personal operating system</div>
          <h2 className="hero-title">{greeting}, keep your momentum moving.</h2>
          <p className="hero-copy">Plan your tasks, break big goals into weekly milestones, and keep everything saved locally on your device.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
            <button className="btn btn-primary" onClick={() => setShowNew(true)}>+ New Task</button>
            <button className="btn" onClick={() => onNavigate('goals')}>Create Goal</button>
            <button className="btn btn-ghost" onClick={exportData}>Backup Data</button>
          </div>
        </div>

        <div className="hero-summary">
          <div className="hero-summary__card accent">
            <div className="hero-summary__value">{stats.todayCount}</div>
            <div className="hero-summary__label">Due today</div>
          </div>
          <div className="hero-summary__card">
            <div className="hero-summary__value">{streak}</div>
            <div className="hero-summary__label">Day streak</div>
          </div>
          <div className="hero-summary__card">
            <div className="hero-summary__value">{goalStats.active}</div>
            <div className="hero-summary__label">Active goals</div>
          </div>
          <div className="hero-summary__card">
            <div className="hero-summary__value">{stats.overdueCount}</div>
            <div className="hero-summary__label">Overdue tasks</div>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="dashboard-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        <StatCard value={stats.pending} label="Pending Tasks" trend={`${stats.todayCount} due today`} color="var(--accent2)" icon="✦" />
        <StatCard value={stats.completed} label="Completed" trend={`${stats.completionRate}% rate`} color="var(--green)" icon="◉" />
        <StatCard value={goalStats.active} label="Active Goals" trend={`${goalStats.total} total`} color="var(--amber)" icon="◎" />
        <StatCard value={streak} label="Day Streak" trend="Keep going! 🔥" color="var(--pink)" icon="🔥" />
      </div>

      {/* Row 1: Today + side panels */}
      <div className="dashboard-main-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16, marginBottom: 16 }}>
        <Card>
          <CardHeader title="Today's Tasks" action={<button className="btn btn-sm" onClick={() => onNavigate('tasks')}>See all →</button>} />
          {todayTasks.length === 0
            ? <EmptyState icon="✦" title="No tasks today. Add one!" action="+ Add Task" onAction={() => setShowNew(true)} />
            : todayTasks.map(t => <TaskItem key={t.id} task={t} onEdit={setEditTask} onFocus={task => { setFocusTask(task); onNavigate('focus') }} />)
          }
        </Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Weekly bar chart */}
          <Card>
            <CardHeader title="Week Activity" />
            <div className="bar-chart" style={{ height: 80, alignItems: 'flex-end' }}>
              {stats.last7.map((d, i) => (
                <div key={i} className="bar-col">
                  <div className="bar" style={{ height: Math.max(4, (d.count / maxBar) * 68) }} title={`${d.count} tasks`} />
                  <span style={{ fontSize: 10, color: 'var(--text3)' }}>{d.label}</span>
                </div>
              ))}
            </div>
          </Card>
          {/* Goal progress */}
          <Card>
            <CardHeader title="Goal Progress" action={<button className="btn btn-sm" onClick={() => onNavigate('goals')}>View →</button>} />
            {activeGoals.length === 0
              ? <div style={{ fontSize: 12, color: 'var(--text3)' }}>No active goals</div>
              : activeGoals.map(g => (
                <div key={g.id} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                    <span style={{ color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '75%' }}>{g.emoji} {g.title}</span>
                    <span style={{ color: 'var(--accent2)', flexShrink: 0 }}>{g.progress}%</span>
                  </div>
                  <ProgressBar value={g.progress} />
                </div>
              ))
            }
          </Card>
        </div>
      </div>

      {/* Row 2: Upcoming + Quick Actions */}
      <div className="dashboard-bottom-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card>
          <CardHeader title="Upcoming Tasks" />
          {upcoming.length === 0
            ? <EmptyState title="No upcoming tasks" />
            : upcoming.map(t => <TaskItem key={t.id} task={t} onEdit={setEditTask} />)
          }
        </Card>
        <Card>
          <CardHeader title="Quick Actions" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { icon: '✦', label: 'Add New Task', action: () => setShowNew(true) },
              { icon: '◎', label: 'Create Goal', action: () => onNavigate('goals') },
              { icon: '◉', label: 'Start Focus Session', action: () => onNavigate('focus') },
              { icon: '◑', label: 'Daily Reflection', action: () => onNavigate('reflection') },
              { icon: '▲', label: 'View Insights', action: () => onNavigate('productivity') },
              { icon: '⊞', label: 'Export Data', action: exportData },
            ].map(a => (
              <button key={a.label} className="btn" style={{ justifyContent: 'flex-start', gap: 12 }} onClick={a.action}>
                <span style={{ color: 'var(--accent2)' }}>{a.icon}</span> {a.label}
              </button>
            ))}
          </div>
        </Card>
      </div>

      {(showNew || editTask) && (
        <TaskModal task={editTask} onClose={() => { setShowNew(false); setEditTask(null) }} />
      )}
    </div>
  )
}
