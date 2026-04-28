import * as Notifications from 'expo-notifications'
import * as Device from 'expo-device'
import { Platform } from 'react-native'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
})

export const mobileNotifications = {
  async requestPermission() {
    if (!Device.isDevice) return false
    const { status: existing } = await Notifications.getPermissionsAsync()
    if (existing === 'granted') return true
    const { status } = await Notifications.requestPermissionsAsync()
    if (status !== 'granted') return false
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'GoalSync Reminders',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#7c5cfc',
      })
    }
    return true
  },

  async scheduleReminder(task) {
    if (!task.dueDate || !task.dueTime || task.reminder === '') return
    const granted = await this.requestPermission()
    if (!granted) return

    try {
      await Notifications.cancelScheduledNotificationAsync(`task-${task.id}`)
    } catch {}

    const dt = new Date(`${task.dueDate}T${task.dueTime}`)
    const offsetMs = (parseInt(task.reminder) || 0) * 60 * 1000
    const fireAt = new Date(dt.getTime() - offsetMs)

    if (fireAt <= new Date()) return

    try {
      await Notifications.scheduleNotificationAsync({
        identifier: `task-${task.id}`,
        content: {
          title: `⏰ ${task.title}`,
          body: task.description || `Due at ${task.dueTime}`,
          data: { taskId: task.id },
          sound: true,
          color: '#7c5cfc',
        },
        trigger: { date: fireAt },
      })
    } catch (e) {
      console.warn('Schedule notification error:', e)
    }
  },

  async cancelReminder(taskId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(`task-${taskId}`)
    } catch {}
  },

  async scheduleStreakReminder() {
    const tomorrow8pm = new Date()
    tomorrow8pm.setDate(tomorrow8pm.getDate() + 1)
    tomorrow8pm.setHours(20, 0, 0, 0)

    try {
      await Notifications.scheduleNotificationAsync({
        identifier: 'streak-reminder',
        content: {
          title: '🔥 Keep your streak alive!',
          body: 'Complete a task today to maintain your streak.',
          color: '#f5a623',
        },
        trigger: { date: tomorrow8pm, repeats: false },
      })
    } catch {}
  },

  useNotificationListener(handler) {
    const sub = Notifications.addNotificationReceivedListener(handler)
    return () => sub.remove()
  },

  useNotificationResponseListener(handler) {
    const sub = Notifications.addNotificationResponseReceivedListener(handler)
    return () => sub.remove()
  },
}

export default mobileNotifications
