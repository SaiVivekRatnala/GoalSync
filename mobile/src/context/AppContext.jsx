import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import mobileStorage from '../storage/mobileStorage.js'
import mobileNotifications from '../services/mobileNotifications.js'
import { generateSeedData } from '../utils/goalBreakdown.js'

const AppContext = createContext(null)

const initialState = {
  tasks: [], goals: [], reflections: [],
  streak: 0, lastActive: '', theme: 'dark',
  loading: true, focusTask: null, toasts: [],
}

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD': return { ...state, ...action.payload, loading: false }
    case 'SET_TASKS': return { ...state, tasks: action.payload }
    case 'SET_GOALS': return { ...state, goals: action.payload }
    case 'SET_REFLECTIONS': return { ...state, reflections: action.payload }
    case 'SET_STREAK': return { ...state, streak: action.payload }
    case 'SET_THEME': return { ...state, theme: action.payload }
    case 'SET_FOCUS': return { ...state, focusTask: action.payload }
    case 'ADD_TOAST': return { ...state, toasts: [...state.toasts, action.payload] }
    case 'REMOVE_TOAST': return { ...state, toasts: state.toasts.filter(t => t.id !== action.payload) }
    default: return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    async function load() {
      const [tasks, goals, reflections, theme, streak, lastActive] = await Promise.all([
        mobileStorage.getAll('tasks'),
        mobileStorage.getAll('goals'),
        mobileStorage.getAll('reflections'),
        mobileStorage.getSetting('theme', 'dark'),
        mobileStorage.getSetting('streak', 0),
        mobileStorage.getSetting('lastActive', ''),
      ])
      dispatch({ type: 'LOAD', payload: { tasks, goals, reflections, theme, streak, lastActive } })

      // Seed if empty
      if (tasks.length === 0) {
        const seed = generateSeedData()
        for (const t of seed.tasks) await mobileStorage.saveOne('tasks', t)
        for (const g of seed.goals) await mobileStorage.saveOne('goals', g)
        const allTasks = await mobileStorage.getAll('tasks')
        const allGoals = await mobileStorage.getAll('goals')
        dispatch({ type: 'SET_TASKS', payload: allTasks })
        dispatch({ type: 'SET_GOALS', payload: allGoals })
      }

      await mobileNotifications.requestPermission()
      updateStreakInternal(streak, lastActive)
    }
    load()
  }, [])

  async function updateStreakInternal(currentStreak, lastActive) {
    const today = new Date().toDateString()
    const yesterday = new Date(Date.now() - 86400000).toDateString()
    if (lastActive === today) return
    let newStreak = currentStreak
    if (lastActive === yesterday) newStreak = currentStreak + 1
    else if (lastActive !== today) newStreak = 1
    dispatch({ type: 'SET_STREAK', payload: newStreak })
    await mobileStorage.setSetting('streak', newStreak)
    await mobileStorage.setSetting('lastActive', today)
  }

  const saveTask = useCallback(async (task) => {
    const all = await mobileStorage.saveOne('tasks', task)
    dispatch({ type: 'SET_TASKS', payload: all })
    if (task.reminder !== '' && task.dueDate && task.dueTime) {
      mobileNotifications.scheduleReminder(task)
    }
  }, [])

  const deleteTask = useCallback(async (id) => {
    const all = await mobileStorage.deleteOne('tasks', id)
    dispatch({ type: 'SET_TASKS', payload: all })
    mobileNotifications.cancelReminder(id)
  }, [])

  const toggleTask = useCallback(async (id) => {
    const task = state.tasks.find(t => t.id === id)
    if (!task) return
    const updated = { ...task, status: task.status === 'completed' ? 'pending' : 'completed', completedAt: task.status === 'completed' ? null : Date.now() }
    const all = await mobileStorage.saveOne('tasks', updated)
    dispatch({ type: 'SET_TASKS', payload: all })
  }, [state.tasks])

  const saveGoal = useCallback(async (goal) => {
    const all = await mobileStorage.saveOne('goals', goal)
    dispatch({ type: 'SET_GOALS', payload: all })
  }, [])

  const deleteGoal = useCallback(async (id) => {
    const all = await mobileStorage.deleteOne('goals', id)
    dispatch({ type: 'SET_GOALS', payload: all })
  }, [])

  const toggleMilestone = useCallback(async (goalId, milestoneId) => {
    const goal = state.goals.find(g => g.id === goalId)
    if (!goal) return
    const milestones = goal.milestones.map(m => m.id === milestoneId ? { ...m, done: !m.done } : m)
    const progress = Math.round((milestones.filter(m => m.done).length / milestones.length) * 100)
    const updated = { ...goal, milestones, progress }
    const all = await mobileStorage.saveOne('goals', updated)
    dispatch({ type: 'SET_GOALS', payload: all })
  }, [state.goals])

  const saveReflection = useCallback(async (r) => {
    const all = await mobileStorage.saveOne('reflections', r)
    dispatch({ type: 'SET_REFLECTIONS', payload: all })
  }, [])

  const toggleTheme = useCallback(async () => {
    const next = state.theme === 'dark' ? 'light' : 'dark'
    dispatch({ type: 'SET_THEME', payload: next })
    await mobileStorage.setSetting('theme', next)
  }, [state.theme])

  const addToast = useCallback((title, message, type = 'info') => {
    const id = Date.now() + Math.random()
    dispatch({ type: 'ADD_TOAST', payload: { id, title, message, type } })
    setTimeout(() => dispatch({ type: 'REMOVE_TOAST', payload: id }), 3000)
  }, [])

  const setFocusTask = useCallback((task) => dispatch({ type: 'SET_FOCUS', payload: task }), [])

  const clearAllData = useCallback(async () => {
    await mobileStorage.clearAll()
    dispatch({ type: 'LOAD', payload: { tasks: [], goals: [], reflections: [], streak: 0, lastActive: '', theme: 'dark', loading: false } })
    addToast('Data Cleared', 'All data removed', 'info')
  }, [addToast])

  const value = {
    ...state,
    saveTask, deleteTask, toggleTask,
    saveGoal, deleteGoal, toggleMilestone,
    saveReflection, toggleTheme,
    addToast, setFocusTask, clearAllData,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be inside AppProvider')
  return ctx
}
