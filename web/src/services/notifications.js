/**
 * GoalSync – Notification Service
 * Handles browser notifications and reminder scheduling
 */

class NotificationService {
  constructor() {
    this.scheduledTimers = new Map()
    this.permission = 'default'
    this._init()
  }

  async _init() {
    if (!('Notification' in window)) return
    this.permission = Notification.permission
  }

  async requestPermission() {
    if (!('Notification' in window)) return false
    if (Notification.permission === 'granted') return true
    const result = await Notification.requestPermission()
    this.permission = result
    return result === 'granted'
  }

  async scheduleTaskReminder(task) {
    if (!task.dueDate || !task.dueTime || task.reminder === '') return

    const granted = await this.requestPermission()
    if (!granted) return

    // Cancel existing timer for this task
    this.cancelReminder(task.id)

    const dt = new Date(`${task.dueDate}T${task.dueTime}`)
    const offsetMs = (parseInt(task.reminder) || 0) * 60 * 1000
    const fireAt = dt.getTime() - offsetMs
    const delay = fireAt - Date.now()

    if (delay <= 0) return

    const timer = setTimeout(() => {
      this.showNotification(`⏰ Reminder: ${task.title}`, {
        body: task.description || `Due at ${task.dueTime}`,
        tag: `task-${task.id}`,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
      })
    }, delay)

    this.scheduledTimers.set(task.id, timer)
  }

  cancelReminder(taskId) {
    const timer = this.scheduledTimers.get(taskId)
    if (timer) {
      clearTimeout(timer)
      this.scheduledTimers.delete(taskId)
    }
  }

  showNotification(title, options = {}) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return null

    try {
      const n = new Notification(title, {
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        vibrate: [200, 100, 200],
        ...options,
      })

      n.onclick = () => {
        window.focus()
        n.close()
      }

      return n
    } catch (e) {
      console.warn('Notification failed:', e)
      return null
    }
  }

  scheduleSnooze(task, minutes = 5) {
    const delay = minutes * 60 * 1000
    setTimeout(() => {
      this.showNotification(`🔔 Snoozed: ${task.title}`, {
        body: `Reminder after ${minutes} min snooze`,
        tag: `snooze-${task.id}`,
      })
    }, delay)
  }

  scheduleStreakReminder() {
    const now = new Date()
    const target = new Date()
    target.setHours(20, 0, 0, 0) // 8pm daily reminder
    if (target <= now) target.setDate(target.getDate() + 1)
    const delay = target - now

    setTimeout(() => {
      this.showNotification('🔥 Keep your streak alive!', {
        body: 'Complete a task today to maintain your streak.',
        tag: 'streak-reminder',
      })
    }, delay)
  }
}

export const notifications = new NotificationService()
export default notifications
