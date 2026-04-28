import React from 'react'
import { View, Text, ScrollView } from 'react-native'
import { useApp } from '../context/AppContext.jsx'
import { useTheme, Card, SectionHeader, ProgressBar } from '../components/UI.jsx'
import { spacing, radius } from '../utils/theme.js'

function InsightCard({ value, label, color, sub }) {
  const t = useTheme()
  return (
    <View style={{ flex: 1, backgroundColor: t.surface2, borderRadius: radius.md, padding: 14 }}>
      <Text style={{ fontFamily: 'Syne_800ExtraBold', fontSize: 26, color: color || t.accent2 }}>{value}</Text>
      <Text style={{ fontSize: 10, color: t.text3, marginTop: 3, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>
      {sub ? <Text style={{ fontSize: 11, color: t.text2, marginTop: 5 }}>{sub}</Text> : null}
    </View>
  )
}

export default function ProductivityScreen() {
  const { tasks, goals, streak } = useApp()
  const t = useTheme()

  const done = tasks.filter(t => t.status === 'completed')
  const rate = tasks.length ? Math.round(done.length / tasks.length * 100) : 0
  const hours = Array(24).fill(0)
  done.forEach(t => { if (t.hour != null) hours[t.hour]++ })
  const peakHour = hours.indexOf(Math.max(...hours))
  const peakLabel = peakHour < 12 ? `${peakHour || 12}${peakHour === 0 ? 'AM' : 'AM'}` : peakHour === 12 ? '12PM' : `${peakHour - 12}PM`

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000)
    const ds = d.toDateString()
    return { label: ['Su','Mo','Tu','We','Th','Fr','Sa'][d.getDay()], count: tasks.filter(t => t.completedAt && new Date(t.completedAt).toDateString() === ds).length }
  })
  const maxBar = Math.max(1, ...last7.map(d => d.count))

  const heatmap = Array.from({ length: 28 }, (_, i) => {
    const ds = new Date(Date.now() - (27 - i) * 86400000).toDateString()
    return Math.min(tasks.filter(t => t.completedAt && new Date(t.completedAt).toDateString() === ds).length, 4)
  })

  const byCat = {}
  tasks.forEach(t => {
    if (!byCat[t.category]) byCat[t.category] = { total: 0, done: 0 }
    byCat[t.category].total++
    if (t.status === 'completed') byCat[t.category].done++
  })

  const heatColors = ['surface3', 'accent20', 'accent40', 'accent65', 'accent']
  const heatBgs = [t.surface3, 'rgba(124,92,252,0.2)', 'rgba(124,92,252,0.4)', 'rgba(124,92,252,0.65)', t.accent]

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: spacing.lg }} showsVerticalScrollIndicator={false}>
      <SectionHeader title="Insights" subtitle="Track your productivity patterns" />

      {/* KPIs */}
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
        <InsightCard value={tasks.length} label="Total Tasks" color={t.accent2} />
        <InsightCard value={`${rate}%`} label="Completion" color={t.green} sub={`${done.length} done`} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
        <InsightCard value={streak} label="Streak" color={t.pink} sub="🔥 days" />
        <InsightCard value={peakLabel} label="Peak Hour" color={t.amber} />
      </View>

      {/* Bar chart */}
      <Card style={{ marginBottom: 16 }}>
        <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 12, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 }}>Last 7 Days</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 90, gap: 6 }}>
          {last7.map((d, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              {d.count > 0 && <Text style={{ fontSize: 9, color: t.text2 }}>{d.count}</Text>}
              <View style={{ width: '100%', height: Math.max(4, (d.count / maxBar) * 72), backgroundColor: d.count > 0 ? t.accent : t.surface3, borderRadius: 4 }} />
              <Text style={{ fontSize: 9, color: t.text3 }}>{d.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Heatmap */}
      <Card style={{ marginBottom: 16 }}>
        <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 12, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>28-Day Heatmap</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {heatmap.map((v, i) => (
            <View key={i} style={{ width: 28, height: 28, borderRadius: 4, backgroundColor: heatBgs[v] }} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: 10 }}>
          <Text style={{ fontSize: 10, color: t.text3 }}>Less</Text>
          {heatBgs.map((bg, i) => <View key={i} style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: bg }} />)}
          <Text style={{ fontSize: 10, color: t.text3 }}>More</Text>
        </View>
      </Card>

      {/* By category */}
      <Card style={{ marginBottom: 16 }}>
        <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 12, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 }}>By Category</Text>
        {Object.entries(byCat).length === 0
          ? <Text style={{ fontSize: 13, color: t.text3 }}>No data yet</Text>
          : Object.entries(byCat).map(([cat, v]) => (
            <View key={cat} style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                <Text style={{ fontSize: 13, color: t.text2, fontFamily: 'DMSans_400Regular' }}>{cat}</Text>
                <Text style={{ fontSize: 12, color: t.text3 }}>{v.done}/{v.total}</Text>
              </View>
              <ProgressBar value={v.total ? Math.round(v.done / v.total * 100) : 0} />
            </View>
          ))
        }
      </Card>

      {/* Goal summary */}
      <Card style={{ marginBottom: 16 }}>
        <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 12, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 }}>Goal Overview</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          {[
            { val: goals.length, label: 'Total', color: t.amber },
            { val: goals.filter(g => g.progress < 100).length, label: 'Active', color: t.accent2 },
            { val: `${goals.length ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length) : 0}%`, label: 'Avg Progress', color: t.green },
          ].map((item, i) => (
            <View key={i} style={{ alignItems: 'center' }}>
              <Text style={{ fontFamily: 'Syne_800ExtraBold', fontSize: 26, color: item.color }}>{item.val}</Text>
              <Text style={{ fontSize: 10, color: t.text3, marginTop: 3, textTransform: 'uppercase', letterSpacing: 0.3 }}>{item.label}</Text>
            </View>
          ))}
        </View>
      </Card>
      <View style={{ height: 30 }} />
    </ScrollView>
  )
}
