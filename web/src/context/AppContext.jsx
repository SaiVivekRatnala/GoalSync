import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import storage from '../storage/db.js'

const AppContext = createContext(null)

const initialState = {
  tasks: [],
  goals: [],
  reflections: [],
  streak: 0,
  lastActive: '',
  theme: 'dark',
  seeded: false,
  loading: true,
  focusTask: null,
  toasts: [],
  notifications: [],
}

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD':
      return { ...state, ...action.payload, loading: false }
    case 'SET_TASKS':
      return { ...state, tasks: action.payload }
    case 'SET_GOALS':
      return { ...state, goals: action.payload }
    case 'SET_REFLECTIONS':
      return { ...state, reflections: action.payload }
    case 'SET_STREAK':
      return { ...state, streak: action.payload }
    case 'SET_THEME':
      return { ...state, theme: action.payload }
    case 'SET_SEEDED':
      return { ...state, seeded: action.payload }
    case 'SET_FOCUS':
      return { ...state, focusTask: action.payload }
    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.payload] }
    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.payload) }
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Load all data from IndexedDB on mount
  useEffect(() => {
    async function loadData() {
      try {
        const [tasks, goals, reflections, theme, streak, lastActive, seeded] = await Promise.all([
          storage.getAll('tasks'),
          storage.getAll('goals'),
          storage.getAll('reflections'),
          storage.getSetting('theme', 'dark'),
          storage.getSetting('streak', 0),
          storage.getSetting('lastActive', ''),
          storage.getSetting('seeded', false),
        ])

        dispatch({
          type: 'LOAD',
          payload: { tasks, goals, reflections, theme, streak, lastActive, seeded },
        })

        // Apply theme
        document.documentElement.classList.toggle('light', theme === 'light')
      } catch (error) {
        console.error('Failed to load app data:', error)
        dispatch({ type: 'LOAD', payload: { tasks: [], goals: [], reflections: [], theme: 'dark', streak: 0, lastActive: '', seeded: false } })
      }
    }
    loadData()
  }, [])

  // Theme effect
  useEffect(() => {
    if (!state.loading) {
      document.documentElement.classList.toggle('light', state.theme === 'light')
      storage.setSetting('theme', state.theme)
    }
  }, [state.theme, state.loading])

  useEffect(() => {
    if (!state.loading) {
      storage.setSetting('seeded', state.seeded)
    }
  }, [state.seeded, state.loading])

  // ---- Task Actions ----
  const saveTask = useCallback(async (task) => {
    await storage.save('tasks', task)
    const all = await storage.getAll('tasks')
    dispatch({ type: 'SET_TASKS', payload: all })
  }, [])

  const deleteTask = useCallback(async (id) => {
    await storage.delete('tasks', id)
    const all = await storage.getAll('tasks')
    dispatch({ type: 'SET_TASKS', payload: all })
  }, [])

  const toggleTask = useCallback(async (id) => {
    const task = state.tasks.find((t) => t.id === id)
    if (!task) return
    const updated = {
      ...task,
      status: task.status === 'completed' ? 'pending' : 'completed',
      completedAt: task.status === 'completed' ? null : Date.now(),
    }
    await storage.save('tasks', updated)
    const all = await storage.getAll('tasks')
    dispatch({ type: 'SET_TASKS', payload: all })
    return updated
  }, [state.tasks])

  // ---- Goal Actions ----
  const saveGoal = useCallback(async (goal) => {
    await storage.save('goals', goal)
    const all = await storage.getAll('goals')
    dispatch({ type: 'SET_GOALS', payload: all })
  }, [])

  const deleteGoal = useCallback(async (id) => {
    await storage.delete('goals', id)
    const all = await storage.getAll('goals')
    dispatch({ type: 'SET_GOALS', payload: all })
  }, [])

  const toggleMilestone = useCallback(async (goalId, milestoneId) => {
    const goal = state.goals.find((g) => g.id === goalId)
    if (!goal) return
    const milestones = goal.milestones.map((m) =>
      m.id === milestoneId ? { ...m, done: !m.done } : m
    )
    const progress = Math.round((milestones.filter((m) => m.done).length / milestones.length) * 100)
    const updated = { ...goal, milestones, progress }
    await storage.save('goals', updated)
    const all = await storage.getAll('goals')
    dispatch({ type: 'SET_GOALS', payload: all })
  }, [state.goals])

  // ---- Reflection Actions ----
  const saveReflection = useCallback(async (reflection) => {
    await storage.save('reflections', reflection)
    const all = await storage.getAll('reflections')
    dispatch({ type: 'SET_REFLECTIONS', payload: all })
  }, [])

  // ---- Streak ----
  const updateStreak = useCallback(async () => {
    const today = new Date().toDateString()
    const yesterday = new Date(Date.now() - 86400000).toDateString()
    let newStreak = state.streak
    if (state.lastActive === today) return
    if (state.lastActive === yesterday) newStreak = state.streak + 1
    else if (state.lastActive !== today) newStreak = 1
    dispatch({ type: 'SET_STREAK', payload: newStreak })
    await storage.setSetting('streak', newStreak)
    await storage.setSetting('lastActive', today)
  }, [state.streak, state.lastActive])

  // ---- Theme ----
  const toggleTheme = useCallback(() => {
    const next = state.theme === 'dark' ? 'light' : 'dark'
    dispatch({ type: 'SET_THEME', payload: next })
  }, [state.theme])

  // ---- Toast ----
  const addToast = useCallback((title, message, type = 'info') => {
    const id = Date.now() + Math.random()
    dispatch({ type: 'ADD_TOAST', payload: { id, title, message, type } })
    setTimeout(() => dispatch({ type: 'REMOVE_TOAST', payload: id }), 3500)
  }, [])

  // ---- Focus ----
  const setFocusTask = useCallback((task) => {
    dispatch({ type: 'SET_FOCUS', payload: task })
  }, [])

  // ---- Import/Export ----
  const exportData = useCallback(async () => {
    const data = await storage.exportAll()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `goalsync-backup-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
    addToast('Export Complete', 'Your data has been downloaded', 'success')
  }, [addToast])

  const importData = useCallback(async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const data = JSON.parse(e.target.result)
          await storage.importAll(data)
          const [tasks, goals, reflections] = await Promise.all([
            storage.getAll('tasks'),
            storage.getAll('goals'),
            storage.getAll('reflections'),
          ])
          dispatch({ type: 'SET_TASKS', payload: tasks })
          dispatch({ type: 'SET_GOALS', payload: goals })
          dispatch({ type: 'SET_REFLECTIONS', payload: reflections })
          addToast('Import Complete', `${tasks.length} tasks restored`, 'success')
          resolve()
        } catch (err) {
          addToast('Import Failed', 'Invalid backup file', 'error')
          reject(err)
        }
      }
      reader.readAsText(file)
    })
  }, [addToast])

  const clearAllData = useCallback(async () => {
    await storage.clearAll()
    dispatch({ type: 'SET_TASKS', payload: [] })
    dispatch({ type: 'SET_GOALS', payload: [] })
    dispatch({ type: 'SET_REFLECTIONS', payload: [] })
    dispatch({ type: 'SET_STREAK', payload: 0 })
    addToast('Data Cleared', 'All data has been removed', 'info')
  }, [addToast])

  const value = {
    ...state,
    saveTask, deleteTask, toggleTask,
    saveGoal, deleteGoal, toggleMilestone,
    saveReflection,
    updateStreak, toggleTheme,
    seeded: state.seeded,
    setSeeded: (value) => dispatch({ type: 'SET_SEEDED', payload: value }),
    addToast,
    setFocusTask,
    exportData, importData, clearAllData,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

export default AppContext
