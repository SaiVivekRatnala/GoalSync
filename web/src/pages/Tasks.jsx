import React, { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useTasks } from '../hooks/useGoalSync.js'
import { TaskItem, TaskModal } from '../components/TaskModal.jsx'
import { Tabs, EmptyState, SectionHeader } from '../components/UI.jsx'

const CATEGORIES = ['All','Work','Personal','Health','Learning','Finance','Other']

export default function Tasks({ onNavigate }) {
  const { tasks, setFocusTask } = useApp()
  const [tab, setTab] = useState('pending')
  const [cat, setCat] = useState('All')
  const [search, setSearch] = useState('')
  const [editTask, setEditTask] = useState(null)
  const [showNew, setShowNew] = useState(false)

  const filtered = useTasks({ status: tab === 'all' ? undefined : tab, category: cat, search })

  const tabs = [
    { value: 'pending', label: 'Pending', count: tasks.filter(t => t.status === 'pending').length },
    { value: 'completed', label: 'Completed', count: tasks.filter(t => t.status === 'completed').length },
    { value: 'all', label: 'All', count: tasks.length },
  ]

  return (
    <div>
      <SectionHeader title="Tasks" action={<button className="btn btn-primary" onClick={() => setShowNew(true)}>+ New Task</button>} />

      {/* Search + filter bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-wrap" style={{ flex: 1, minWidth: 180 }}>
          <span style={{ color: 'var(--text3)', fontSize: 14 }}>⌕</span>
          <input placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Category chips */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, marginBottom: 14 }}>
        {CATEGORIES.map(c => (
          <button key={c} className={`btn btn-sm${cat === c ? ' btn-primary' : ''}`} onClick={() => setCat(c)} style={{ flexShrink: 0 }}>{c}</button>
        ))}
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {filtered.length === 0
        ? <EmptyState icon="✦" title={search ? 'No tasks match your search' : 'No tasks here. Create one!'} action={search ? undefined : '+ Add Task'} onAction={() => setShowNew(true)} />
        : filtered.map(t => (
          <TaskItem key={t.id} task={t} onEdit={setEditTask} onFocus={task => { setFocusTask(task); onNavigate('focus') }} />
        ))
      }

      {(showNew || editTask) && (
        <TaskModal task={editTask} onClose={() => { setShowNew(false); setEditTask(null) }} />
      )}
    </div>
  )
}
