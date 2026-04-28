import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, Share, Alert } from 'react-native'
import { useApp } from '../context/AppContext.jsx'
import { useTheme, Card, SectionHeader, Button, FormInput } from '../components/UI.jsx'
import { spacing, radius } from '../utils/theme.js'

const MOODS = ['😞','😐','🙂','😊','🤩']

export function ReflectionScreen() {
  const { reflections, saveReflection, addToast } = useApp()
  const t = useTheme()
  const todayKey = new Date().toDateString()
  const existing = reflections.find(r => r.id === todayKey)
  const [form, setForm] = useState({ accomplished: existing?.accomplished || '', challenges: existing?.challenges || '', improvements: existing?.improvements || '', mood: existing?.mood ?? 2 })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSave() {
    await saveReflection({ id: todayKey, date: todayKey, ...form, savedAt: Date.now() })
    addToast('Reflection saved', 'Keep going! 🌟', 'success')
  }

  const past = [...reflections].reverse().filter(r => r.id !== todayKey).slice(0, 5)
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: spacing.lg }} showsVerticalScrollIndicator={false}>
      <SectionHeader title="Daily Reflection" subtitle={today} />

      {[
        { num: 1, q: 'What did you accomplish today?', key: 'accomplished', ph: 'List your wins, big or small...' },
        { num: 2, q: 'What challenges did you face?', key: 'challenges', ph: 'What got in the way?' },
        { num: 3, q: 'What will you do better tomorrow?', key: 'improvements', ph: 'One thing to improve...' },
      ].map(item => (
        <Card key={item.num} style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10, alignItems: 'flex-start' }}>
            <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: t.accentBg, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 11, fontFamily: 'DMSans_500Medium', color: t.accent2 }}>{item.num}</Text>
            </View>
            <Text style={{ fontSize: 14, color: t.text2, flex: 1, lineHeight: 20 }}>{item.q}</Text>
          </View>
          <FormInput value={form[item.key]} onChange={v => set(item.key, v)} placeholder={item.ph} multiline />
        </Card>
      ))}

      <Card style={{ marginBottom: 20 }}>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12, alignItems: 'flex-start' }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: t.accentBg, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 11, fontFamily: 'DMSans_500Medium', color: t.accent2 }}>4</Text>
          </View>
          <Text style={{ fontSize: 14, color: t.text2 }}>Rate your day</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {MOODS.map((e, i) => (
            <TouchableOpacity key={i} onPress={() => set('mood', i)}
              style={{ width: 44, height: 44, borderRadius: radius.sm, borderWidth: 1, borderColor: form.mood === i ? t.accent : t.border, backgroundColor: form.mood === i ? t.accentBg : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 22 }}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      <TouchableOpacity onPress={handleSave}
        style={{ backgroundColor: t.accent, padding: 14, borderRadius: radius.md, alignItems: 'center', marginBottom: 24 }}>
        <Text style={{ color: '#fff', fontSize: 15, fontFamily: 'DMSans_500Medium' }}>Save Reflection ✦</Text>
      </TouchableOpacity>

      {past.length > 0 && (
        <View>
          <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 13, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 }}>Past Reflections</Text>
          {past.map(r => (
            <Card key={r.id} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text style={{ fontSize: 12, color: t.text3 }}>{r.date}</Text>
                <Text style={{ fontSize: 18 }}>{MOODS[r.mood] || ''}</Text>
              </View>
              {r.accomplished ? <Text style={{ fontSize: 13, color: t.text2, lineHeight: 18 }} numberOfLines={3}>{r.accomplished}</Text> : null}
            </Card>
          ))}
        </View>
      )}
      <View style={{ height: 40 }} />
    </ScrollView>
  )
}

export function SettingsScreen() {
  const { tasks, goals, reflections, streak, theme, toggleTheme, clearAllData, addToast } = useApp()
  const t = useTheme()

  async function handleExport() {
    const data = { tasks, goals, reflections, streak, exportedAt: new Date().toISOString(), version: '1.0.0' }
    try {
      await Share.share({ message: JSON.stringify(data, null, 2), title: 'GoalSync Backup' })
    } catch (e) { addToast('Export failed', e.message, 'error') }
  }

  function handleClear() {
    Alert.alert('Clear All Data', 'This will permanently delete all tasks, goals, and reflections. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete All', style: 'destructive', onPress: clearAllData },
    ])
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: spacing.lg }} showsVerticalScrollIndicator={false}>
      <SectionHeader title="Settings" />

      {/* Stats */}
      <Card style={{ marginBottom: 16 }}>
        <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 13, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 14 }}>Your Data</Text>
        {[
          { label: 'Tasks', value: tasks.length, icon: '✦' },
          { label: 'Goals', value: goals.length, icon: '◎' },
          { label: 'Reflections', value: reflections.length, icon: '◑' },
          { label: 'Day Streak', value: streak + ' 🔥', icon: '🔥' },
        ].map(item => (
          <View key={item.label} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.border }}>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <Text style={{ fontSize: 16 }}>{item.icon}</Text>
              <Text style={{ fontSize: 14, color: t.text2, fontFamily: 'DMSans_400Regular' }}>{item.label}</Text>
            </View>
            <Text style={{ fontSize: 14, fontFamily: 'Syne_700Bold', color: t.accent2 }}>{item.value}</Text>
          </View>
        ))}
      </Card>

      {/* Theme */}
      <Card style={{ marginBottom: 16 }}>
        <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 13, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 14 }}>Appearance</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 14, color: t.text2 }}>Theme</Text>
          <TouchableOpacity onPress={toggleTheme}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: t.surface2, padding: 8, borderRadius: radius.sm, borderWidth: 1, borderColor: t.border }}>
            <Text style={{ fontSize: 14 }}>{theme === 'dark' ? '🌙' : '☀️'}</Text>
            <Text style={{ fontSize: 13, color: t.text2, fontFamily: 'DMSans_500Medium', textTransform: 'capitalize' }}>{theme}</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* Backup */}
      <Card style={{ marginBottom: 16 }}>
        <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 13, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 14 }}>Backup</Text>
        <Text style={{ fontSize: 13, color: t.text2, lineHeight: 18, marginBottom: 14 }}>Export all your data to share or save as a backup file.</Text>
        <Button label="⊞  Export Data" onPress={handleExport} variant="primary" />
      </Card>

      {/* Danger zone */}
      <Card style={{ borderColor: t.red, marginBottom: 40 }}>
        <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 13, color: t.red, marginBottom: 8 }}>Danger Zone</Text>
        <Text style={{ fontSize: 13, color: t.text2, marginBottom: 14 }}>Permanently delete all data. Cannot be undone.</Text>
        <Button label="✕  Clear All Data" onPress={handleClear} variant="danger" />
      </Card>
    </ScrollView>
  )
}
