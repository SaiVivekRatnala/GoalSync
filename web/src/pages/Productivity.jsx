import React from 'react'
import { useTaskStats, useGoalStats } from '../hooks/useGoalSync.js'
import { SectionHeader, Card, CardHeader, ProgressBar } from '../components/UI.jsx'
import { useApp } from '../context/AppContext.jsx'

function InsightCard({ value, label, color = 'var(--accent2)', sub }) {
  return (
    <div style={{ background: 'var(--surface2)', borderRadius: 12, padding: '16px 18px' }}>
      <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 28, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 6 }}>{sub}</div>}
    </div>
  )
}

export default function Productivity() {
  const { streak } = useApp()
  const stats = useTaskStats()
  const goalStats = useGoalStats()
  const maxBar = Math.max(1, ...stats.last7.map(d => d.count))

  const peakLabel = stats.peakHour === 0 ? '12 AM' : stats.peakHour < 12 ? `${stats.peakHour} AM` : stats.peakHour === 12 ? '12 PM' : `${stats.peakHour - 12} PM`
  const timeHint = stats.peakHour < 6 ? 'Night owl 🌙' : stats.peakHour < 12 ? 'Morning person ☀' : stats.peakHour < 17 ? 'Afternoon focus 🌤' : stats.peakHour < 21 ? 'Evening worker 🌆' : 'Night owl 🌙'

  return (
    <div>
      <SectionHeader title="Productivity Insights" subtitle="Understand your work patterns and improve" />

      {/* KPI grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        <InsightCard value={stats.total} label="Total Tasks" color="var(--accent2)" />
        <InsightCard value={`${stats.completionRate}%`} label="Completion Rate" color="var(--green)" sub={`${stats.completed} done`} />
        <InsightCard value={peakLabel} label="Peak Hour" color="var(--amber)" sub={timeHint} />
        <InsightCard value={streak} label="Current Streak" color="var(--pink)" sub="🔥 Days" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Bar chart */}
        <Card>
          <CardHeader title="Last 7 Days" />
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 100 }}>
            {stats.last7.map((d, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ fontSize: 10, color: 'var(--text2)', marginBottom: 2, opacity: d.count > 0 ? 1 : 0 }}>{d.count}</div>
                <div style={{ width: '100%', minHeight: 4, height: `${Math.max(4, (d.count / maxBar) * 80)}px`, background: d.count > 0 ? 'linear-gradient(180deg,var(--accent),var(--accent2))' : 'var(--surface3)', borderRadius: '4px 4px 0 0', transition: 'height .5s ease' }} />
                <span style={{ fontSize: 10, color: 'var(--text3)' }}>{d.label}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Category breakdown */}
        <Card>
          <CardHeader title="By Category" />
          {Object.entries(stats.byCategory).length === 0
            ? <div style={{ fontSize: 13, color: 'var(--text3)' }}>No data yet</div>
            : Object.entries(stats.byCategory).map(([cat, v]) => (
              <div key={cat} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5, color: 'var(--text2)' }}>
                  <span>{cat}</span>
                  <span style={{ color: 'var(--text3)' }}>{v.done}/{v.total}</span>
                </div>
                <ProgressBar value={v.total ? Math.round((v.done / v.total) * 100) : 0} />
              </div>
            ))
          }
        </Card>
      </div>

      {/* Heatmap */}
      <Card>
        <CardHeader title="28-Day Activity Heatmap" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
          {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
            <div key={d} style={{ fontSize: 10, color: 'var(--text3)', textAlign: 'center', paddingBottom: 4 }}>{d}</div>
          ))}
          {stats.heatmap28.map((v, i) => (
            <div key={i} className={`heat-cell heat-${v}`} title={`${v} tasks completed`} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12, fontSize: 11, color: 'var(--text3)' }}>
          <span>Less</span>
          {[0,1,2,3,4].map(v => <div key={v} className={`heat-cell heat-${v}`} style={{ width: 14, height: 14, flexShrink: 0, borderRadius: 3 }} />)}
          <span>More</span>
        </div>
      </Card>

      {/* Goal summary */}
      <Card style={{ marginTop: 16 }}>
        <CardHeader title="Goal Overview" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--amber)' }}>{goalStats.total}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2, textTransform: 'uppercase' }}>Total Goals</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--accent2)' }}>{goalStats.active}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2, textTransform: 'uppercase' }}>Active</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--green)' }}>{goalStats.avgProgress}%</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2, textTransform: 'uppercase' }}>Avg Progress</div>
          </div>
        </div>
      </Card>
    </div>
  )
}
