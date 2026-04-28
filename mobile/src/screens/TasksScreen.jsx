import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native'
import { useApp } from '../context/AppContext.jsx'
import { useTheme, EmptyState } from '../components/UI.jsx'
import { TaskItem, TaskModal } from '../components/TaskModal.jsx'
import { spacing, radius } from '../utils/theme.js'

const CATS = ['All','Work','Personal','Health','Learning','Finance','Other']
const TABS = [
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Done' },
  { value: 'all', label: 'All' },
]

export default function TasksScreen() {
  const { tasks } = useApp()
  const t = useTheme()
  const [tab, setTab] = useState('pending')
  const [cat, setCat] = useState('All')
  const [search, setSearch] = useState('')
  const [editTask, setEditTask] = useState(null)
  const [showNew, setShowNew] = useState(false)

  const filtered = useMemo(() => {
    let r = [...tasks]
    if (tab !== 'all') r = r.filter(x => x.status === tab)
    if (cat !== 'All') r = r.filter(x => x.category === cat)
    if (search) r = r.filter(x => x.title.toLowerCase().includes(search.toLowerCase()))
    const o = { High: 0, Medium: 1, Low: 2 }
    return r.sort((a, b) => (o[a.priority] ?? 1) - (o[b.priority] ?? 1))
  }, [tasks, tab, cat, search])

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {/* Search */}
      <View style={{ padding: spacing.lg, paddingBottom: 8, backgroundColor: t.bg2, borderBottomWidth: 1, borderBottomColor: t.border }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.surface, borderRadius: radius.sm, borderWidth: 1, borderColor: t.border, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 12 }}>
          <Text style={{ color: t.text3, fontSize: 16 }}>⌕</Text>
          <TextInput value={search} onChangeText={setSearch} placeholder="Search tasks..." placeholderTextColor={t.text3} style={{ flex: 1, color: t.text, fontSize: 14, fontFamily: 'DMSans_400Regular' }} />
        </View>
        {/* Tabs */}
        <View style={{ flexDirection: 'row', gap: 4, backgroundColor: t.surface2, borderRadius: radius.sm, padding: 4 }}>
          {TABS.map(tb => {
            const count = tasks.filter(x => tb.value === 'all' || x.status === tb.value).length
            return (
              <TouchableOpacity key={tb.value} onPress={() => setTab(tb.value)}
                style={{ flex: 1, paddingVertical: 6, borderRadius: 6, alignItems: 'center', backgroundColor: tab === tb.value ? t.surface : 'transparent' }}>
                <Text style={{ fontSize: 12, color: tab === tb.value ? t.text : t.text2, fontFamily: 'DMSans_500Medium' }}>{tb.label} ({count})</Text>
              </TouchableOpacity>
            )
          })}
        </View>
      </View>

      {/* Category filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 48, backgroundColor: t.bg2 }} contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: 8, gap: 8, flexDirection: 'row' }}>
        {CATS.map(c => (
          <TouchableOpacity key={c} onPress={() => setCat(c)}
            style={{ paddingHorizontal: 14, paddingVertical: 5, borderRadius: radius.full, borderWidth: 1, borderColor: cat === c ? t.accent : t.border, backgroundColor: cat === c ? t.accentBg : 'transparent' }}>
            <Text style={{ fontSize: 12, color: cat === c ? t.accent2 : t.text2, fontFamily: 'DMSans_500Medium' }}>{c}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Task list */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.lg }} showsVerticalScrollIndicator={false}>
        {filtered.length === 0
          ? <EmptyState icon="✦" title={search ? 'No tasks match your search' : 'No tasks here!'} actionLabel={search ? undefined : '+ Add Task'} onAction={() => setShowNew(true)} />
          : filtered.map(task => <TaskItem key={task.id} task={task} onEdit={setEditTask} />)
        }
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity onPress={() => setShowNew(true)}
        style={{ position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', shadowColor: t.accent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}>
        <Text style={{ color: '#fff', fontSize: 24, fontWeight: '300', marginTop: -2 }}>+</Text>
      </TouchableOpacity>

      {(showNew || editTask) && <TaskModal task={editTask} onClose={() => { setShowNew(false); setEditTask(null) }} />}
    </View>
  )
}
