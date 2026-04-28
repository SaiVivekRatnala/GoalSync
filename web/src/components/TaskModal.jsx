import React, { useState } from 'react'
import { Modal, ModalActions, FormGroup, FormRow, PriorityTag, Tag, ProgressBar } from './UI.jsx'
import { useApp } from '../context/AppContext.jsx'
import { genId } from '../utils/goalBreakdown.js'
import notifications from '../services/notifications.js'

const CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Finance', 'Other']
const PRIORITIES = ['High', 'Medium', 'Low']

export function TaskModal({ task = null, onClose }) {
  const { saveTask, deleteTask, addToast } = useApp()
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'Medium',
    category: task?.category || 'Work',
    dueDate: task?.dueDate || '',
    dueTime: task?.dueTime || '',
    estimatedTime: task?.estimatedTime || '',
    reminder: task?.reminder ?? '',
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSave() {
    if (!form.title.trim()) { addToast('Error', 'Title is required', 'error'); return }
    const saved = {
      ...(task || {}),
      id: task?.id || genId(),
      ...form,
      status: task?.status || 'pending',
      createdAt: task?.createdAt || Date.now(),
      completedAt: task?.completedAt || null,
      hour: new Date().getHours(),
    }
    await saveTask(saved)
    if (saved.reminder !== '' && saved.dueDate && saved.dueTime) {
      notifications.scheduleTaskReminder(saved)
    }
    addToast('Task saved', form.title, 'success')
    onClose()
  }

  async function handleDelete() {
    if (!task) return
    await deleteTask(task.id)
    notifications.cancelReminder(task.id)
    addToast('Task deleted', '', 'info')
    onClose()
  }

  return (
    <Modal title={task ? 'Edit Task' : 'New Task'} onClose={onClose}>
      <FormGroup label="Title">
        <input className="form-input" placeholder="What needs to be done?" value={form.title} onChange={e => set('title', e.target.value)} autoFocus />
      </FormGroup>
      <FormGroup label="Description">
        <textarea className="form-input" rows={2} placeholder="Optional details..." value={form.description} onChange={e => set('description', e.target.value)} />
      </FormGroup>
      <FormRow>
        <FormGroup label="Priority">
          <select className="form-input" value={form.priority} onChange={e => set('priority', e.target.value)}>
            {PRIORITIES.map(p => <option key={p}>{p}</option>)}
          </select>
        </FormGroup>
        <FormGroup label="Category">
          <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </FormGroup>
      </FormRow>
      <FormRow>
        <FormGroup label="Due Date">
          <input className="form-input" type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
        </FormGroup>
        <FormGroup label="Due Time">
          <input className="form-input" type="time" value={form.dueTime} onChange={e => set('dueTime', e.target.value)} />
        </FormGroup>
      </FormRow>
      <FormRow>
        <FormGroup label="Estimated (minutes)">
          <input className="form-input" type="number" placeholder="e.g. 30" value={form.estimatedTime} onChange={e => set('estimatedTime', e.target.value)} />
        </FormGroup>
        <FormGroup label="Reminder">
          <select className="form-input" value={form.reminder} onChange={e => set('reminder', e.target.value)}>
            <option value="">No reminder</option>
            <option value="0">At due time</option>
            <option value="5">5 min before</option>
            <option value="15">15 min before</option>
            <option value="30">30 min before</option>
            <option value="60">1 hr before</option>
          </select>
        </FormGroup>
      </FormRow>
      <ModalActions>
        <button className="btn" onClick={onClose}>Cancel</button>
        {task && <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>}
        <button className="btn btn-primary" onClick={handleSave}>Save Task</button>
      </ModalActions>
    </Modal>
  )
}

export function TaskItem({ task, onEdit, onFocus }) {
  const { toggleTask } = useApp()
  const isDone = task.status === 'completed'
  const isOverdue = !isDone && task.dueDate && new Date(task.dueDate) < new Date() && task.dueDate !== new Date().toISOString().split('T')[0]

  return (
    <div className={`task-item${isDone ? ' done' : ''}`} onClick={() => onEdit?.(task)} style={{ borderLeftColor: isOverdue ? 'var(--red)' : undefined, borderLeftWidth: isOverdue ? 2 : undefined }}>
      <div
        className={`checkbox${isDone ? ' checked' : ''}`}
        onClick={e => { e.stopPropagation(); toggleTask(task.id) }}
      >
        {isDone ? '✓' : ''}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: isDone ? 'var(--text3)' : 'var(--text)', textDecoration: isDone ? 'line-through' : 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{task.title}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 5, flexWrap: 'wrap', alignItems: 'center' }}>
          <PriorityTag priority={task.priority} />
          {task.category && <Tag variant="accent">{task.category}</Tag>}
          {task.dueDate && <Tag variant="blue">📅 {task.dueDate}</Tag>}
          {task.estimatedTime && <Tag variant="accent">⏱ {task.estimatedTime}m</Tag>}
          {isOverdue && <Tag variant="high">Overdue</Tag>}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 4, opacity: 0, transition: 'opacity .15s' }} className="task-actions">
        {onFocus && !isDone && (
          <button className="btn btn-sm btn-icon" title="Focus" onClick={e => { e.stopPropagation(); onFocus(task) }}>◉</button>
        )}
      </div>
    </div>
  )
}
