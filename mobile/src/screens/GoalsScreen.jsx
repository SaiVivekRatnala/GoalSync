import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Modal, TouchableWithoutFeedback, KeyboardAvoidingView, Platform } from 'react-native'
import { useApp } from '../context/AppContext.jsx'
import { useTheme, Card, SectionHeader, ProgressBar, EmptyState, Button, FormInput } from '../components/UI.jsx'
import { generateGoalBreakdown, genId } from '../utils/goalBreakdown.js'
import { spacing, radius } from '../utils/theme.js'

function GoalModal({ goal, onClose }) {
  const { saveGoal, addToast } = useApp()
  const t = useTheme()
  const [form, setForm] = useState({ title: goal?.title || '', deadline: goal?.deadline || '', category: goal?.category || 'Career', emoji: goal?.emoji || '🎯' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSave() {
    if (!form.title.trim()) { addToast('Error', 'Title required', 'error'); return }
    const bd = generateGoalBreakdown(form.title)
    await saveGoal({ ...(goal || {}), id: goal?.id || genId(), ...form, ...bd, milestones: goal?.milestones || bd.milestones, progress: goal?.progress || 0, createdAt: goal?.createdAt || Date.now() })
    addToast('Goal created', `${bd.weeks} milestones generated ✦`, 'success')
    onClose()
  }

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
              <View style={{ backgroundColor: t.bg3, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 }}>
                <View style={{ width: 40, height: 4, backgroundColor: t.border2, borderRadius: 2, alignSelf: 'center', marginBottom: 16 }} />
                <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 18, color: t.text, marginBottom: 16 }}>New Goal</Text>
                <ScrollView showsVerticalScrollIndicator={false}>
                  <FormInput label="Goal Title" value={form.title} onChange={v => set('title', v)} placeholder='e.g. "Prepare for placements in 60 days"' />
                  <View style={{ backgroundColor: t.accentBg, padding: 12, borderRadius: radius.sm, marginBottom: 14 }}>
                    <Text style={{ fontSize: 12, color: t.accent2, lineHeight: 18 }}>✦ Include "in X days" to auto-generate milestones & daily tasks</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}><FormInput label="Deadline" value={form.deadline} onChange={v => set('deadline', v)} placeholder="YYYY-MM-DD" /></View>
                    <View style={{ flex: 1 }}><FormInput label="Emoji" value={form.emoji} onChange={v => set('emoji', v)} placeholder="🎯" /></View>
                  </View>
                  <Text style={{ fontSize: 11, color: t.text3, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: 'DMSans_500Medium' }}>Category</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {['Career','Health','Learning','Finance','Personal','Other'].map(c => (
                        <TouchableOpacity key={c} onPress={() => set('category', c)}
                          style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: radius.full, borderWidth: 1, borderColor: form.category === c ? t.accent : t.border, backgroundColor: form.category === c ? t.accentBg : 'transparent' }}>
                          <Text style={{ fontSize: 13, color: form.category === c ? t.accent2 : t.text2, fontFamily: 'DMSans_400Regular' }}>{c}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </ScrollView>
                <View style={{ flexDirection: 'row', gap: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: t.border }}>
                  <Button label="Cancel" onPress={onClose} style={{ flex: 1 }} />
                  <Button label="Create Goal ✦" onPress={handleSave} variant="primary" style={{ flex: 1 }} />
                </View>
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  )
}

function GoalCard({ goal }) {
  const { toggleMilestone, deleteGoal } = useApp()
  const t = useTheme()
  const [expanded, setExpanded] = useState(false)
  const daysLeft = goal.deadline ? Math.ceil((new Date(goal.deadline) - new Date()) / 86400000) : null

  return (
    <View style={{ backgroundColor: t.surface, borderRadius: radius.md, borderWidth: 1, borderColor: t.border, padding: spacing.lg, marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
        <Text style={{ fontSize: 28 }}>{goal.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 15, color: t.text, marginBottom: 3 }}>{goal.title}</Text>
          <Text style={{ fontSize: 12, color: t.text3 }}>
            {goal.category} · {goal.milestones?.length || 0} milestones
            {daysLeft != null ? ` · ${daysLeft > 0 ? `${daysLeft}d left` : `${Math.abs(daysLeft)}d overdue`}` : ''}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
            <View style={{ flex: 1 }}><ProgressBar value={goal.progress} /></View>
            <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 13, color: t.accent2 }}>{goal.progress}%</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <TouchableOpacity onPress={() => setExpanded(e => !e)} style={{ padding: 6 }}>
            <Text style={{ color: t.text3, fontSize: 14 }}>{expanded ? '▲' : '▼'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => deleteGoal(goal.id)} style={{ padding: 6 }}>
            <Text style={{ color: t.red, fontSize: 14 }}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>

      {expanded && goal.milestones?.map(m => (
        <TouchableOpacity key={m.id} onPress={() => toggleMilestone(goal.id, m.id)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: radius.sm, backgroundColor: t.bg4, marginBottom: 6, opacity: m.done ? 0.6 : 1 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: m.done ? t.green : t.border2 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontFamily: 'DMSans_500Medium', color: t.text }}>Week {m.week}: {m.label}</Text>
            <Text style={{ fontSize: 11, color: t.text3, marginTop: 2 }}>{m.tasks?.length || 0} tasks · Days {m.startDay}–{m.endDay}</Text>
          </View>
          <Text style={{ fontSize: 12, color: m.done ? t.green : t.text3 }}>{m.done ? '✓' : '○'}</Text>
        </TouchableOpacity>
      ))}
    </View>
  )
}

export default function GoalsScreen() {
  const { goals } = useApp()
  const t = useTheme()
  const [showModal, setShowModal] = useState(false)

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }} showsVerticalScrollIndicator={false}>
        <SectionHeader title="Goal Planner" subtitle="Smart breakdown with weekly milestones" />
        {goals.length === 0
          ? <EmptyState icon="◎" title="No goals yet. Create one with smart breakdown!" actionLabel="+ Create Goal" onAction={() => setShowModal(true)} />
          : goals.map(g => <GoalCard key={g.id} goal={g} />)
        }
        <View style={{ height: 80 }} />
      </ScrollView>

      <TouchableOpacity onPress={() => setShowModal(true)}
        style={{ position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', shadowColor: t.accent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}>
        <Text style={{ color: '#fff', fontSize: 24, fontWeight: '300', marginTop: -2 }}>+</Text>
      </TouchableOpacity>

      {showModal && <GoalModal onClose={() => setShowModal(false)} />}
    </View>
  )
}
