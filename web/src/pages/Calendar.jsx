import React, { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { Card, EmptyState } from '../components/UI.jsx'
import { TaskItem, TaskModal } from '../components/TaskModal.jsx'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa']

export default function CalendarPage() {
  const { tasks } = useApp()
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth())
  const [year, setYear] = useState(now.getFullYear())
  const [editTask, setEditTask] = useState(null)
  const [selected, setSelected] = useState(now.toISOString().split('T')[0])

  function prev() { if (month === 0) { setMonth(11); setYear(y => y-1) } else setMonth(m => m-1) }
  function next() { if (month === 11) { setMonth(0); setYear(y => y+1) } else setMonth(m => m+1) }

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month+1, 0).getDate()
  const prevMonthDays = new Date(year, month, 0).getDate()

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push({ day: prevMonthDays - firstDay + i + 1, curr: false })
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, curr: true })
  while (cells.length < 42) cells.push({ day: cells.length - firstDay - daysInMonth + 1, curr: false })

  const taskMap = {}
  tasks.forEach(t => { if (t.dueDate) taskMap[t.dueDate] = (taskMap[t.dueDate] || 0) + 1 })

  const selectedTasks = tasks.filter(t => t.dueDate === selected)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 20 }}>
      {/* Calendar */}
      <div>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <button className="btn btn-ghost btn-icon" onClick={prev}>‹</button>
            <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15 }}>{MONTHS[month]} {year}</div>
            <button className="btn btn-ghost btn-icon" onClick={next}>›</button>
          </div>
          <div className="cal-grid" style={{ marginBottom: 4 }}>
            {DAYS.map(d => <div key={d} className="cal-day-name">{d}</div>)}
          </div>
          <div className="cal-grid">
            {cells.map((c, i) => {
              const dateStr = c.curr ? `${year}-${String(month+1).padStart(2,'0')}-${String(c.day).padStart(2,'0')}` : null
              const isToday = dateStr === now.toISOString().split('T')[0]
              const isSelected = dateStr === selected
              const hasTasks = dateStr && taskMap[dateStr]
              return (
                <div key={i} className={`cal-day${isToday ? ' today' : ''}${hasTasks ? ' has-tasks' : ''}${!c.curr ? ' other-month' : ''}`}
                  style={{ background: isSelected && !isToday ? 'var(--surface2)' : undefined, outline: isSelected ? '1px solid var(--accent)' : undefined }}
                  onClick={() => dateStr && setSelected(dateStr)}>
                  {c.day}
                </div>
              )
            })}
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 14, fontSize: 11, color: 'var(--text3)' }}>
            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} /> Today</div>
            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)' }} /> Has tasks</div>
          </div>
        </Card>
      </div>

      {/* Day tasks */}
      <div>
        <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 16, fontWeight: 700, marginBottom: 14, color: 'var(--text)' }}>
          {new Date(selected + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 10, fontFamily: 'DM Sans,sans-serif', fontWeight: 400 }}>{selectedTasks.length} tasks</span>
        </div>
        {selectedTasks.length === 0
          ? <EmptyState title="No tasks on this day" />
          : selectedTasks.map(t => <TaskItem key={t.id} task={t} onEdit={setEditTask} />)
        }
      </div>

      {editTask && <TaskModal task={editTask} onClose={() => setEditTask(null)} />}
    </div>
  )
}
