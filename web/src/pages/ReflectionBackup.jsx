import React, { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { SectionHeader, Card, FormGroup } from '../components/UI.jsx'
import { genId } from '../utils/goalBreakdown.js'

const MOODS = ['😞','😐','🙂','😊','🤩']

export function Reflection() {
  const { reflections, saveReflection, addToast } = useApp()
  const todayKey = new Date().toDateString()
  const existing = reflections.find(r => r.id === todayKey)

  const [form, setForm] = useState({
    accomplished: existing?.accomplished || '',
    challenges: existing?.challenges || '',
    improvements: existing?.improvements || '',
    mood: existing?.mood ?? 2,
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSave() {
    await saveReflection({ id: todayKey, date: todayKey, ...form, savedAt: Date.now() })
    addToast('Reflection saved', 'Keep the momentum! 🌟', 'success')
  }

  const past = [...reflections].reverse().filter(r => r.id !== todayKey).slice(0, 5)
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div style={{ maxWidth: 640 }}>
      <SectionHeader title="Daily Reflection" subtitle={today} />

      <Card style={{ marginBottom: 14 }}>
        <div className="reflect-q"><div className="reflect-num">1</div>What did you accomplish today?</div>
        <textarea className="form-input" rows={3} placeholder="List your wins, big or small..." value={form.accomplished} onChange={e => set('accomplished', e.target.value)} />
      </Card>
      <Card style={{ marginBottom: 14 }}>
        <div className="reflect-q"><div className="reflect-num">2</div>What challenges did you face?</div>
        <textarea className="form-input" rows={3} placeholder="What got in the way?" value={form.challenges} onChange={e => set('challenges', e.target.value)} />
      </Card>
      <Card style={{ marginBottom: 14 }}>
        <div className="reflect-q"><div className="reflect-num">3</div>What will you do better tomorrow?</div>
        <textarea className="form-input" rows={3} placeholder="One thing to improve..." value={form.improvements} onChange={e => set('improvements', e.target.value)} />
      </Card>
      <Card style={{ marginBottom: 20 }}>
        <div className="reflect-q"><div className="reflect-num">4</div>Rate your day</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          {MOODS.map((e, i) => (
            <button key={i} className="btn btn-icon" style={{ fontSize: 22, borderColor: form.mood === i ? 'var(--accent)' : undefined, background: form.mood === i ? 'var(--accent-bg)' : undefined }} onClick={() => set('mood', i)}>{e}</button>
          ))}
        </div>
      </Card>

      <button className="btn btn-primary" style={{ width: '100%', padding: '12px', fontSize: 15 }} onClick={handleSave}>Save Reflection ✦</button>

      {past.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>Past Reflections</div>
          {past.map(r => (
            <Card key={r.id} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text3)' }}>{r.date}</span>
                <span style={{ fontSize: 18 }}>{MOODS[r.mood] || ''}</span>
              </div>
              {r.accomplished && <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.5 }}><span style={{ color: 'var(--green)' }}>✦ </span>{r.accomplished.slice(0, 120)}{r.accomplished.length > 120 ? '…' : ''}</div>}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export function Backup() {
  const { tasks, goals, reflections, exportData, importData, clearAllData, addToast } = useApp()
  const [importing, setImporting] = useState(false)

  function handleImport() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async e => {
      const file = e.target.files?.[0]
      if (!file) return
      setImporting(true)
      try { await importData(file) } finally { setImporting(false) }
    }
    input.click()
  }

  async function handleClear() {
    if (window.confirm('This will delete ALL your tasks, goals, and reflections. Are you sure?')) {
      await clearAllData()
    }
  }

  return (
    <div style={{ maxWidth: 520 }}>
      <SectionHeader title="Backup & Restore" subtitle="Your data stays 100% local on your device" />

      <Card style={{ marginBottom: 14 }}>
        <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Export Data</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14, lineHeight: 1.5 }}>Download all your data as a JSON backup file. Import it on any device to restore everything.</div>
        <div style={{ display: 'flex', gap: 16, marginBottom: 14, fontSize: 13, color: 'var(--text3)' }}>
          <span>✦ {tasks.length} tasks</span>
          <span>◎ {goals.length} goals</span>
          <span>◑ {reflections.length} reflections</span>
        </div>
        <button className="btn btn-primary" onClick={exportData}>⊞ Download Backup</button>
      </Card>

      <Card style={{ marginBottom: 14 }}>
        <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Import Data</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14 }}>Restore from a GoalSync backup file. This will merge with existing data.</div>
        <button className="btn" onClick={handleImport} disabled={importing}>{importing ? 'Importing...' : '↑ Import JSON'}</button>
      </Card>

      <Card style={{ borderColor: 'var(--red-bg)' }}>
        <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 14, fontWeight: 700, marginBottom: 8, color: 'var(--red)' }}>Danger Zone</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14 }}>Permanently delete all data. This cannot be undone.</div>
        <button className="btn btn-danger" onClick={handleClear}>✕ Clear All Data</button>
      </Card>
    </div>
  )
}
