import React, { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { generateGoalBreakdown, genId } from '../utils/goalBreakdown.js'
import { Modal, ModalActions, FormGroup, FormRow, SectionHeader, EmptyState, ProgressBar, Card } from '../components/UI.jsx'

function GoalModal({ goal, onClose }) {
  const { saveGoal, addToast } = useApp()
  const [form, setForm] = useState({
    title: goal?.title || '',
    deadline: goal?.deadline || '',
    category: goal?.category || 'Career',
    emoji: goal?.emoji || '🎯',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSave() {
    if (!form.title.trim()) { addToast('Error', 'Title required', 'error'); return }
    const breakdown = generateGoalBreakdown(form.title)
    const saved = {
      ...(goal || {}),
      id: goal?.id || genId(),
      ...form,
      ...breakdown,
      progress: goal?.progress || 0,
      milestones: goal?.milestones || breakdown.milestones,
      createdAt: goal?.createdAt || Date.now(),
    }
    await saveGoal(saved)
    addToast('Goal created', `${breakdown.weeks} milestones generated ✦`, 'success')
    onClose()
  }

  return (
    <Modal title={goal ? 'Edit Goal' : 'New Goal'} onClose={onClose}>
      <FormGroup label="Goal Title">
        <input className="form-input" placeholder='e.g. "Prepare for placements in 60 days"' value={form.title} onChange={e => set('title', e.target.value)} autoFocus />
      </FormGroup>
      <div style={{ background: 'var(--accent-bg)', padding: '10px 12px', borderRadius: 8, fontSize: 13, color: 'var(--accent2)', marginBottom: 14, lineHeight: 1.5 }}>
        ✦ Smart Breakdown: Include "in X days" to auto-generate weekly milestones & daily tasks
      </div>
      <FormRow>
        <FormGroup label="Deadline">
          <input className="form-input" type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
        </FormGroup>
        <FormGroup label="Category">
          <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
            {['Career','Health','Learning','Finance','Personal','Other'].map(c => <option key={c}>{c}</option>)}
          </select>
        </FormGroup>
      </FormRow>
      <FormGroup label="Emoji Icon">
        <input className="form-input" placeholder="🎯" value={form.emoji} onChange={e => set('emoji', e.target.value)} style={{ maxWidth: 80 }} />
      </FormGroup>
      <ModalActions>
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSave}>Create Goal ✦</button>
      </ModalActions>
    </Modal>
  )
}

function GoalCard({ goal }) {
  const { toggleMilestone, deleteGoal } = useApp()
  const [expanded, setExpanded] = useState(true)
  const daysLeft = goal.deadline ? Math.ceil((new Date(goal.deadline) - new Date()) / 86400000) : null

  return (
    <div className="goal-card">
      <div style={{ display: 'flex', gap: 14, marginBottom: 14, alignItems: 'flex-start' }}>
        <div style={{ fontSize: 28, lineHeight: 1 }}>{goal.emoji}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 3 }}>{goal.title}</div>
          <div style={{ display: 'flex', gap: 10, fontSize: 12, color: 'var(--text3)', flexWrap: 'wrap' }}>
            <span>📅 {goal.deadline || 'No deadline'}</span>
            <span>· {goal.category}</span>
            <span>· {goal.milestones?.length || 0} milestones</span>
            {daysLeft != null && <span style={{ color: daysLeft < 7 ? 'var(--red)' : 'var(--text3)' }}>· {daysLeft > 0 ? `${daysLeft}d left` : `${Math.abs(daysLeft)}d overdue`}</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
            <div style={{ flex: 1 }}><ProgressBar value={goal.progress} /></div>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent2)', flexShrink: 0 }}>{goal.progress}%</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setExpanded(e => !e)} title={expanded ? 'Collapse' : 'Expand'}>{expanded ? '▲' : '▼'}</button>
          <button className="btn btn-danger btn-icon btn-sm" onClick={() => deleteGoal(goal.id)} title="Delete">✕</button>
        </div>
      </div>

      {expanded && goal.milestones?.map(m => (
        <div key={m.id} className={`milestone${m.done ? ' done' : ''}`} onClick={() => toggleMilestone(goal.id, m.id)}>
          <div className="milestone-dot" />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 500 }}>Week {m.week}: {m.label}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{m.tasks?.length || 0} tasks · Days {m.startDay}–{m.endDay}</div>
          </div>
          <div style={{ fontSize: 12, color: m.done ? 'var(--green)' : 'var(--text3)' }}>
            {m.done ? '✓ Done' : 'Pending'}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Goals() {
  const { goals } = useApp()
  const [showModal, setShowModal] = useState(false)

  return (
    <div>
      <SectionHeader
        title="Goal Planner"
        subtitle="Smart breakdown with weekly milestones & daily tasks"
        action={<button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Goal</button>}
      />
      {goals.length === 0
        ? <EmptyState icon="◎" title="No goals yet. Create one with smart breakdown!" action="+ Create Goal" onAction={() => setShowModal(true)} />
        : goals.map(g => <GoalCard key={g.id} goal={g} />)
      }
      {showModal && <GoalModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
