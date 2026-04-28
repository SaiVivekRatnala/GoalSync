import AsyncStorage from '@react-native-async-storage/async-storage'

const PREFIX = 'goalsync_'

export const mobileStorage = {
  async getAll(key) {
    try {
      const val = await AsyncStorage.getItem(PREFIX + key)
      return val ? JSON.parse(val) : []
    } catch { return [] }
  },

  async save(key, items) {
    try {
      await AsyncStorage.setItem(PREFIX + key, JSON.stringify(items))
    } catch (e) { console.error('Storage save error:', e) }
  },

  async saveOne(storeName, item) {
    const all = await this.getAll(storeName)
    const idx = all.findIndex(x => x.id === item.id)
    if (idx >= 0) all[idx] = item
    else all.push(item)
    await this.save(storeName, all)
    return all
  },

  async deleteOne(storeName, id) {
    const all = (await this.getAll(storeName)).filter(x => x.id !== id)
    await this.save(storeName, all)
    return all
  },

  async getSetting(key, def = null) {
    try {
      const v = await AsyncStorage.getItem(PREFIX + 'setting_' + key)
      return v !== null ? JSON.parse(v) : def
    } catch { return def }
  },

  async setSetting(key, val) {
    try {
      await AsyncStorage.setItem(PREFIX + 'setting_' + key, JSON.stringify(val))
    } catch (e) { console.error(e) }
  },

  async exportAll() {
    const [tasks, goals, reflections] = await Promise.all([
      this.getAll('tasks'),
      this.getAll('goals'),
      this.getAll('reflections'),
    ])
    return { tasks, goals, reflections, exportedAt: new Date().toISOString(), version: '1.0.0' }
  },

  async clearAll() {
    const keys = await AsyncStorage.getAllKeys()
    const gsKeys = keys.filter(k => k.startsWith(PREFIX))
    await AsyncStorage.multiRemove(gsKeys)
  },
}

export default mobileStorage
