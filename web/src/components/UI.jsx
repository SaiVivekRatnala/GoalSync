import React, { useEffect, useRef } from 'react'
import { useApp } from '../context/AppContext.jsx'

// ── Toast Container ──────────────────────────────────────────────────────────
export function ToastContainer() {
  const { toasts } = useApp()
  return (
    <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map(t => <Toast key={t.id} {...t} />)}
    </div>
  )
}

function Toast({ title, message, type }) {
  const colors = { success: 'var(--green)', error: 'var(--red)', warning: 'var(--amber)', info: 'var(--accent2)' }
  return (
    <div className="toast" style={{ borderLeft: `3px solid ${colors[type] || colors.info}` }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: colors[type] || colors.info, marginBottom: 2 }}>{title}</div>
      {message && <div style={{ fontSize: 12, color: 'var(--text2)' }}>{message}</div>}
    </div>
  )
}

// ── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ title, onClose, children, width = 520 }) {
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ width: `min(${width}px, 94vw)` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>{title}</h2>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} style={{ fontSize: 16, color: 'var(--text3)' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ModalActions({ children }) {
  return (
    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
      {children}
    </div>
  )
}

// ── Form helpers ─────────────────────────────────────────────────────────────
export function FormGroup({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label className="form-label">{label}</label>}
      {children}
    </div>
  )
}

export function FormRow({ children }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{children}</div>
}

// ── Tag ──────────────────────────────────────────────────────────────────────
export function Tag({ children, variant = 'accent' }) {
  return <span className={`tag tag-${variant}`}>{children}</span>
}

export function PriorityTag({ priority }) {
  const v = { High: 'high', Medium: 'medium', Low: 'low' }[priority] || 'low'
  return <Tag variant={v}>{priority}</Tag>
}

// ── Progress ─────────────────────────────────────────────────────────────────
export function ProgressBar({ value = 0, variant = 'accent', height = 6 }) {
  return (
    <div className="progress-track" style={{ height }}>
      <div className={`progress-fill progress-${variant}`} style={{ width: `${Math.min(value, 100)}%` }} />
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
export function EmptyState({ icon = '◈', title, action, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <div style={{ fontSize: 14, marginBottom: action ? 16 : 0 }}>{title}</div>
      {action && <button className="btn btn-primary" onClick={onAction} style={{ marginTop: 8 }}>{action}</button>}
    </div>
  )
}

// ── Section header ────────────────────────────────────────────────────────────
export function SectionHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
      <div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text)', lineHeight: 1.2 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 4 }}>{subtitle}</p>}
      </div>
      {action && <div style={{ display: 'flex', gap: 8 }}>{action}</div>}
    </div>
  )
}

// ── Tabs ──────────────────────────────────────────────────────────────────────
export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs" style={{ marginBottom: 16 }}>
      {tabs.map(t => (
        <div key={t.value} className={`tab${active === t.value ? ' active' : ''}`} onClick={() => onChange(t.value)}>
          {t.label}{t.count != null ? ` (${t.count})` : ''}
        </div>
      ))}
    </div>
  )
}

// ── Stat card ─────────────────────────────────────────────────────────────────
export function StatCard({ value, label, trend, color = 'var(--accent2)', icon }) {
  return (
    <div className="stat-card">
      {icon && <div style={{ position: 'absolute', right: 14, top: 14, fontSize: 22, opacity: 0.35 }}>{icon}</div>}
      <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 32, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
      {trend && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 8 }}>{trend}</div>}
    </div>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style, className = '' }) {
  return <div className={`card ${className}`} style={style}>{children}</div>
}

export function CardHeader({ title, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', fontFamily: 'Syne, sans-serif' }}>{title}</div>
      {action}
    </div>
  )
}

// ── Inline spinner ────────────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
      <div style={{ width: 24, height: 24, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
    </div>
  )
}
