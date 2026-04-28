import React, { useState, useEffect, useRef } from 'react'
import { View, Text, TouchableOpacity, ScrollView, Vibration } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { useApp } from '../context/AppContext.jsx'
import { useTheme, Button, EmptyState } from '../components/UI.jsx'
import { spacing, radius } from '../utils/theme.js'

export default function FocusScreen({ navigation, route }) {
  const { tasks, focusTask, setFocusTask, toggleTask, addToast } = useApp()
  const t = useTheme()
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [session, setSession] = useState('focus')
  const intervalRef = useRef(null)

  // Accept task from navigation params
  useEffect(() => {
    if (route?.params?.task) setFocusTask(route.params.task)
  }, [route?.params?.task])

  const total = focusTask?.estimatedTime ? parseInt(focusTask.estimatedTime) * 60 : 1500
  const breakDur = 300
  const currentTotal = session === 'focus' ? total : breakDur
  const remaining = Math.max(0, currentTotal - elapsed)
  const mins = String(Math.floor(remaining / 60)).padStart(2, '0')
  const secs = String(remaining % 60).padStart(2, '0')
  const pct = elapsed / currentTotal
  const R = 90
  const circ = 2 * Math.PI * R

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setElapsed(e => {
          if (e + 1 >= currentTotal) {
            clearInterval(intervalRef.current)
            setRunning(false)
            Vibration.vibrate([0, 300, 200, 300])
            if (session === 'focus') {
              addToast('Session Complete', '🎉 Take a 5-min break!', 'success')
              setSession('break'); setElapsed(0)
            } else {
              addToast('Break Over', 'Ready to focus again?', 'info')
              setSession('focus'); setElapsed(0)
            }
            return 0
          }
          return e + 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running, session, currentTotal])

  function handleComplete() {
    if (!focusTask) return
    toggleTask(focusTask.id)
    addToast('Task Completed', '🎉 ' + focusTask.title, 'success')
    setRunning(false); setElapsed(0); setFocusTask(null)
  }

  function handleExit() {
    setRunning(false); setElapsed(0); setFocusTask(null)
  }

  const pending = tasks.filter(t => t.status === 'pending')
  const strokeColor = session === 'focus' ? t.accent : t.green

  if (!focusTask) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
          <Text style={{ fontFamily: 'Syne_800ExtraBold', fontSize: 22, color: t.text, marginBottom: 4 }}>Focus Mode</Text>
          <Text style={{ fontSize: 13, color: t.text3, marginBottom: 20 }}>Select a task to start deep work</Text>
          {pending.length === 0
            ? <EmptyState title="No pending tasks. Add tasks first!" />
            : pending.map(task => (
              <TouchableOpacity key={task.id} onPress={() => setFocusTask(task)} activeOpacity={0.8}
                style={{ flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: radius.md, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface, marginBottom: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontFamily: 'DMSans_500Medium', color: t.text, marginBottom: 4 }}>{task.title}</Text>
                  <Text style={{ fontSize: 12, color: t.text3 }}>{task.priority} priority{task.estimatedTime ? ` · ${task.estimatedTime} min` : ''}</Text>
                </View>
                <View style={{ backgroundColor: t.accentBg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full }}>
                  <Text style={{ color: t.accent2, fontSize: 12, fontFamily: 'DMSans_500Medium' }}>Focus →</Text>
                </View>
              </TouchableOpacity>
            ))
          }
        </ScrollView>
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', padding: spacing.xl }}>
      {/* Session badge */}
      <View style={{ backgroundColor: session === 'focus' ? t.accentBg : t.greenBg, paddingHorizontal: 16, paddingVertical: 5, borderRadius: radius.full, marginBottom: 32 }}>
        <Text style={{ fontSize: 12, fontFamily: 'DMSans_500Medium', color: session === 'focus' ? t.accent2 : t.green, textTransform: 'uppercase', letterSpacing: 1 }}>
          {session === 'focus' ? '● Deep Focus' : '☕ Break Time'}
        </Text>
      </View>

      {/* SVG ring */}
      <View style={{ width: 220, height: 220, position: 'relative', marginBottom: 28, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={220} height={220} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
          <Circle cx={110} cy={110} r={R} fill="none" stroke={t.surface3} strokeWidth={8} />
          <Circle cx={110} cy={110} r={R} fill="none" stroke={strokeColor} strokeWidth={8}
            strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ - circ * Math.min(pct, 1)} />
        </Svg>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontFamily: 'Syne_800ExtraBold', fontSize: 44, color: t.text, letterSpacing: -1 }}>{mins}:{secs}</Text>
          <Text style={{ fontSize: 11, color: t.text3, textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 }}>{running ? 'Focusing...' : 'Paused'}</Text>
        </View>
      </View>

      {/* Task name */}
      <Text style={{ fontFamily: 'Syne_700Bold', fontSize: 18, color: t.text, textAlign: 'center', marginBottom: 6, maxWidth: 320 }} numberOfLines={2}>{focusTask.title}</Text>
      {focusTask.description ? <Text style={{ fontSize: 13, color: t.text2, textAlign: 'center', maxWidth: 300, marginBottom: 20, lineHeight: 20 }}>{focusTask.description}</Text> : <View style={{ marginBottom: 20 }} />}

      {/* Progress bar */}
      <View style={{ width: 280, height: 6, backgroundColor: t.surface3, borderRadius: 3, overflow: 'hidden', marginBottom: 32 }}>
        <View style={{ height: '100%', width: `${Math.min(pct * 100, 100)}%`, backgroundColor: strokeColor, borderRadius: 3 }} />
      </View>

      {/* Controls */}
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
        <TouchableOpacity onPress={() => setRunning(r => !r)}
          style={{ paddingHorizontal: 32, paddingVertical: 14, borderRadius: radius.md, backgroundColor: t.accent, minWidth: 120, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 15, fontFamily: 'DMSans_500Medium' }}>{running ? '⏸ Pause' : '▶ Start'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setElapsed(0); setRunning(false) }}
          style={{ paddingHorizontal: 16, paddingVertical: 14, borderRadius: radius.md, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface }}>
          <Text style={{ color: t.text, fontSize: 15 }}>↺</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        {session === 'focus' && (
          <TouchableOpacity onPress={handleComplete}
            style={{ paddingHorizontal: 20, paddingVertical: 10, borderRadius: radius.sm, borderWidth: 1, borderColor: t.green, backgroundColor: t.greenBg }}>
            <Text style={{ color: t.green, fontFamily: 'DMSans_500Medium', fontSize: 13 }}>✓ Complete</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={handleExit}
          style={{ paddingHorizontal: 20, paddingVertical: 10, borderRadius: radius.sm, borderWidth: 1, borderColor: t.border }}>
          <Text style={{ color: t.text2, fontFamily: 'DMSans_500Medium', fontSize: 13 }}>✕ Exit</Text>
        </TouchableOpacity>
      </View>

      <Text style={{ fontSize: 11, color: t.text3, marginTop: 24, textAlign: 'center' }}>
        {focusTask.estimatedTime ? `Est: ${focusTask.estimatedTime} min  ·  ` : ''}Priority: {focusTask.priority}
      </Text>
    </View>
  )
}
