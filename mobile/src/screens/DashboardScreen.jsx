import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native'
import { useApp } from '../context/AppContext.jsx'
import { Card, StatCard, SectionHeader, ProgressBar, EmptyState, useTheme } from '../components/UI.jsx'
import { TaskItem, TaskModal } from '../components/TaskModal.jsx'
import { spacing, radius } from '../utils/theme.js'

export default function DashboardScreen({ navigation }) {
  const { tasks, goals, streak } = useApp()
  const t = useTheme()
  const [editTask, setEditTask] = useState(null)
  const [showNew, setShowNew] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const today = new Date().toISOString().split('T')[0]
  const pending = tasks.filter(t => t.status === 'pending')
  const completed = tasks.filter(t => t.status === 'completed')
  const rate = tasks.length ? Math.round(completed.length / tasks.length * 100) : 0
  const todayTasks = tasks.filter(t => !t.dueDate || t.dueDate === today).slice(0, 5)
  const activeGoals = goals.filter(g => g.progress < 100).slice(0, 3)

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000)
    const ds = d.toDateString()
    return { label: ['Su','Mo','Tu','We','Th','Fr','Sa'][d.getDay()], count: tasks.filter(t => t.completedAt && new Date(t.completedAt).toDateString() === ds).length }
  })
  const maxBar = Math.max(1, ...last7.map(d => d.count))

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: spacing.lg }} showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setRefreshing(false)} tintColor={t.accent} />}>

      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <View>
          <Text style={{ fontFamily: 'Syne_800ExtraBold', fontSize: 26, color: t.text }}>GoalSync</Text>
          <Text style={{ fontSize: 13, color: t.text3, marginTop: 2 }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</Text>
        </View>
        <View style={{ alignItems: 'center', backgroundColor: t.surface, borderRadius: radius.md, padding: 10, borderWidth: 1, borderColor: t.border }}>
          <Text style={{ fontFamily: 'Syne_800ExtraBold', fontSize: 20, color: t.accent2 }}>{streak}</Text>
          <Text style={{ fontSize: 10, color: t.text3 }}>🔥 streak</Text>
        </View>
      </View>

      {/* Stat cards */}
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
        <StatCard value={pending.length} label="Pending" color={t.accent2} icon="✦" />
        <StatCard value={completed.length} label="Completed" color={t.green} icon="◉" trend={`${rate}% rate`} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
        <StatCard value={goals.filter(g => g.progress < 100).length} label="Active Goals" color={t.amber} icon="◎" />
        <StatCard value={`${rate}%`} label="Completion" color={t.pink} icon="▲" />
      </View>

      {/* Weekly bars */}
      <Card style={{ marginBottom: 16 }}>
        <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 12, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 }}>Week Activity</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 70, gap: 6 }}>
          {last7.map((d, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <View style={{ width: '100%', height: Math.max(4, (d.count / maxBar) * 55), backgroundColor: d.count > 0 ? t.accent : t.surface3, borderRadius: 4 }} />
              <Text style={{ fontSize: 9, color: t.text3 }}>{d.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Today's tasks */}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 12, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.5 }}>Today's Tasks</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Tasks')}><Text style={{ fontSize: 12, color: t.accent2 }}>See all →</Text></TouchableOpacity>
        </View>
        {todayTasks.length === 0
          ? <EmptyState title="No tasks today!" actionLabel="+ Add Task" onAction={() => setShowNew(true)} />
          : todayTasks.map(t => <TaskItem key={t.id} task={t} onEdit={setEditTask} onFocus={task => { navigation.navigate('Focus', { task }) }} />)
        }
        <TouchableOpacity onPress={() => setShowNew(true)}
          style={{ marginTop: 8, padding: 10, borderRadius: radius.sm, borderWidth: 1, borderColor: t.border, borderStyle: 'dashed', alignItems: 'center' }}>
          <Text style={{ color: t.text3, fontSize: 13 }}>+ Add New Task</Text>
        </TouchableOpacity>
      </Card>

      {/* Goal progress */}
      {activeGoals.length > 0 && (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 12, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.5 }}>Goal Progress</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Goals')}><Text style={{ fontSize: 12, color: t.accent2 }}>View →</Text></TouchableOpacity>
          </View>
          {activeGoals.map(g => (
            <View key={g.id} style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text style={{ fontSize: 13, color: t.text2, flex: 1, fontFamily: 'DMSans_500Medium' }} numberOfLines={1}>{g.emoji} {g.title}</Text>
                <Text style={{ fontSize: 12, color: t.accent2, fontFamily: 'Syne_700Bold' }}>{g.progress}%</Text>
              </View>
              <ProgressBar value={g.progress} />
            </View>
          ))}
        </Card>
      )}

      {(showNew || editTask) && <TaskModal task={editTask} onClose={() => { setShowNew(false); setEditTask(null) }} />}
    </ScrollView>
  )
}
