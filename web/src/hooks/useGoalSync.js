import { useMemo } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { formatRelativeDate, getPriorityClass } from '../utils/goalBreakdown.js'

export function useTasks(filter = {}) {
  const { tasks } = useApp()
  return useMemo(() => {
    let result = [...tasks]
    if (filter.status) result = result.filter(t => t.status === filter.status)
    if (filter.category && filter.category !== 'All') result = result.filter(t => t.category === filter.category)
    if (filter.search) result = result.filter(t => t.title.toLowerCase().includes(filter.search.toLowerCase()) || t.description?.toLowerCase().includes(filter.search.toLowerCase()))
    if (filter.date) result = result.filter(t => t.dueDate === filter.date)
    const order = { High: 0, Medium: 1, Low: 2 }
    result.sort((a, b) => (order[a.priority] ?? 1) - (order[b.priority] ?? 1))
    return result
  }, [tasks, filter.status, filter.category, filter.search, filter.date])
}

export function useTaskStats() {
  const { tasks } = useApp()
  return useMemo(() => {
    const today = new Date().toDateString()
    const total = tasks.length
    const completed = tasks.filter(t => t.status === 'completed')
    const pending = tasks.filter(t => t.status === 'pending')
    const todayTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate).toDateString() === today)
    const overdueCount = tasks.filter(t => t.status === 'pending' && t.dueDate && new Date(t.dueDate) < new Date() && new Date(t.dueDate).toDateString() !== today).length
    const completionRate = total ? Math.round((completed.length / total) * 100) : 0
    const hours = Array(24).fill(0)
    completed.forEach(t => { if (t.hour != null) hours[t.hour]++ })
    const peakHour = hours.indexOf(Math.max(...hours))
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000)
      const ds = d.toDateString()
      return { label: ['Su','Mo','Tu','We','Th','Fr','Sa'][d.getDay()], count: tasks.filter(t => t.completedAt && new Date(t.completedAt).toDateString() === ds).length, date: ds }
    })
    const heatmap28 = Array.from({ length: 28 }, (_, i) => {
      const ds = new Date(Date.now() - (27 - i) * 86400000).toDateString()
      return Math.min(tasks.filter(t => t.completedAt && new Date(t.completedAt).toDateString() === ds).length, 4)
    })
    const byCategory = {}
    tasks.forEach(t => {
      if (!byCategory[t.category]) byCategory[t.category] = { total: 0, done: 0 }
      byCategory[t.category].total++
      if (t.status === 'completed') byCategory[t.category].done++
    })
    return { total, completed: completed.length, pending: pending.length, todayCount: todayTasks.length, overdueCount, completionRate, peakHour, last7, heatmap28, byCategory }
  }, [tasks])
}

export function useGoalStats() {
  const { goals } = useApp()
  return useMemo(() => {
    const active = goals.filter(g => g.progress < 100)
    const done = goals.filter(g => g.progress === 100)
    const avg = goals.length ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length) : 0
    return { total: goals.length, active: active.length, completed: done.length, avgProgress: avg }
  }, [goals])
}

export { formatRelativeDate, getPriorityClass }
