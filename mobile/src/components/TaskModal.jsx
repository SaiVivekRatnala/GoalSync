import React, { useState } from 'react'
import { View, Text, TouchableOpacity, Modal, ScrollView, TouchableWithoutFeedback, KeyboardAvoidingView, Platform } from 'react-native'
import { useApp } from '../context/AppContext.jsx'
import { Button, Tag, Checkbox, FormInput, useTheme } from './UI.jsx'
import { genId, formatRelativeDate } from '../utils/goalBreakdown.js'
import { radius, spacing } from '../utils/theme.js'

const PRIORITIES = ['High', 'Medium', 'Low']
const CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Finance', 'Other']

export function TaskItem({ task, onEdit, onFocus }) {
  const { toggleTask } = useApp()
  const t = useTheme()
  const isDone = task.status === 'completed'
  const isOverdue = !isDone && task.dueDate && new Date(task.dueDate) < new Date() && task.dueDate !== new Date().toISOString().split('T')[0]
  const priMap = { High: 'high', Medium: 'medium', Low: 'low' }

  return (
    <TouchableOpacity onPress={() => onEdit?.(task)} activeOpacity={0.8}
      style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12, borderRadius: radius.sm, borderWidth: 1, borderColor: isOverdue ? t.red : t.border, backgroundColor: t.surface2, marginBottom: 8, borderLeftWidth: isOverdue ? 3 : 1, opacity: isDone ? 0.55 : 1 }}>
      <View style={{ marginTop: 2 }}>
        <Checkbox checked={isDone} onPress={() => toggleTask(task.id)} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, fontFamily: 'DMSans_500Medium', color: isDone ? t.text3 : t.text, textDecorationLine: isDone ? 'line-through' : 'none' }} numberOfLines={2}>{task.title}</Text>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <Tag label={task.priority} variant={priMap[task.priority]} />
          {task.category ? <Tag label={task.category} variant="accent" /> : null}
          {task.dueDate ? <Tag label={`📅 ${formatRelativeDate(task.dueDate)}`} variant="blue" /> : null}
          {isOverdue ? <Tag label="Overdue" variant="high" /> : null}
        </View>
      </View>
      {onFocus && !isDone && (
        <TouchableOpacity onPress={() => onFocus(task)} style={{ padding: 6 }}>
          <Text style={{ fontSize: 18, color: t.accent2 }}>◉</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  )
}

export function TaskModal({ task, onClose }) {
  const { saveTask, deleteTask, addToast } = useApp()
  const t = useTheme()
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'Medium',
    category: task?.category || 'Work',
    dueDate: task?.dueDate || '',
    dueTime: task?.dueTime || '',
    estimatedTime: String(task?.estimatedTime || ''),
    reminder: task?.reminder ?? '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSave() {
    if (!form.title.trim()) { addToast('Error', 'Title required', 'error'); return }
    const saved = { ...(task || {}), id: task?.id || genId(), ...form, status: task?.status || 'pending', createdAt: task?.createdAt || Date.now(), completedAt: task?.completedAt || null, hour: new Date().getHours() }
    await saveTask(saved)
    addToast('Saved', form.title, 'success')
    onClose()
  }

  async function handleDelete() {
    if (!task) return
    await deleteTask(task.id)
    addToast('Deleted', '', 'info')
    onClose()
  }

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
              <View style={{ backgroundColor: t.bg3, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '92%' }}>
                {/* Handle bar */}
                <View style={{ width: 40, height: 4, backgroundColor: t.border2, borderRadius: 2, alignSelf: 'center', marginBottom: 16 }} />
                <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 18, color: t.text, marginBottom: 16 }}>{task ? 'Edit Task' : 'New Task'}</Text>
                <ScrollView showsVerticalScrollIndicator={false}>
                  <FormInput label="Title" value={form.title} onChange={v => set('title', v)} placeholder="What needs to be done?" />
                  <FormInput label="Description" value={form.description} onChange={v => set('description', v)} placeholder="Optional details..." multiline />

                  <Text style={{ fontSize: 11, color: t.text3, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: 'DMSans_500Medium' }}>Priority</Text>
                  <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
                    {PRIORITIES.map(p => (
                      <TouchableOpacity key={p} onPress={() => set('priority', p)}
                        style={{ flex: 1, padding: 8, borderRadius: radius.sm, borderWidth: 1, borderColor: form.priority === p ? t.accent : t.border, backgroundColor: form.priority === p ? t.accentBg : 'transparent', alignItems: 'center' }}>
                        <Text style={{ fontSize: 13, color: form.priority === p ? t.accent2 : t.text2, fontFamily: 'DMSans_500Medium' }}>{p}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={{ fontSize: 11, color: t.text3, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: 'DMSans_500Medium' }}>Category</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {CATEGORIES.map(c => (
                        <TouchableOpacity key={c} onPress={() => set('category', c)}
                          style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full, borderWidth: 1, borderColor: form.category === c ? t.accent : t.border, backgroundColor: form.category === c ? t.accentBg : 'transparent' }}>
                          <Text style={{ fontSize: 13, color: form.category === c ? t.accent2 : t.text2, fontFamily: 'DMSans_400Regular' }}>{c}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>

                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={{ flex: 1 }}><FormInput label="Due Date (YYYY-MM-DD)" value={form.dueDate} onChange={v => set('dueDate', v)} placeholder="2025-08-01" /></View>
                    <View style={{ flex: 1 }}><FormInput label="Due Time (HH:MM)" value={form.dueTime} onChange={v => set('dueTime', v)} placeholder="09:00" /></View>
                  </View>
                  <FormInput label="Estimated Time (minutes)" value={form.estimatedTime} onChange={v => set('estimatedTime', v)} type="number" placeholder="e.g. 30" />
                </ScrollView>

                <View style={{ flexDirection: 'row', gap: 10, paddingTop: 16, borderTopWidth: 1, borderTopColor: t.border, marginTop: 8 }}>
                  <Button label="Cancel" onPress={onClose} style={{ flex: 1 }} />
                  {task && <Button label="Delete" onPress={handleDelete} variant="danger" small />}
                  <Button label="Save Task" onPress={handleSave} variant="primary" style={{ flex: 1 }} />
                </View>
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  )
}
