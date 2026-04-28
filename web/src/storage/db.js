/**
 * GoalSync – IndexedDB Storage Service
 * Provides a clean async API over IndexedDB with localStorage fallback
 */

const DB_NAME = 'goalsync_db'
const DB_VERSION = 1
const STORES = ['tasks', 'goals', 'reflections', 'settings', 'logs']

class StorageService {
  constructor() {
    this.db = null
    this.ready = this._init()
  }

  async _init() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION)

      req.onupgradeneeded = (e) => {
        const db = e.target.result
        STORES.forEach((store) => {
          if (!db.objectStoreNames.contains(store)) {
            db.createObjectStore(store, { keyPath: 'id' })
          }
        })
      }

      req.onsuccess = (e) => {
        this.db = e.target.result
        resolve(this.db)
      }

      req.onerror = () => {
        console.warn('IndexedDB unavailable, falling back to localStorage')
        resolve(null)
      }
    })
  }

  // ---- IndexedDB helpers ----
  async _idbGetAll(store) {
    await this.ready
    if (!this.db) return null
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(store, 'readonly')
      const req = tx.objectStore(store).getAll()
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  }

  async _idbPut(store, item) {
    await this.ready
    if (!this.db) return null
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(store, 'readwrite')
      const req = tx.objectStore(store).put(item)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  }

  async _idbDelete(store, id) {
    await this.ready
    if (!this.db) return null
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(store, 'readwrite')
      const req = tx.objectStore(store).delete(id)
      req.onsuccess = () => resolve()
      req.onerror = () => reject(req.error)
    })
  }

  async _idbClear(store) {
    await this.ready
    if (!this.db) return null
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(store, 'readwrite')
      const req = tx.objectStore(store).clear()
      req.onsuccess = () => resolve()
      req.onerror = () => reject(req.error)
    })
  }

  // ---- localStorage helpers ----
  _lsGet(key) {
    try { return JSON.parse(localStorage.getItem(`gs_${key}`)) || [] } catch { return [] }
  }
  _lsSet(key, val) {
    try { localStorage.setItem(`gs_${key}`, JSON.stringify(val)) } catch (e) { console.error(e) }
  }

  // ---- Public API ----
  async getAll(store) {
    await this.ready
    if (this.db) {
      return this._idbGetAll(store)
    }
    return this._lsGet(store)
  }

  async save(store, item) {
    await this.ready
    if (this.db) {
      await this._idbPut(store, item)
    } else {
      const all = this._lsGet(store)
      const idx = all.findIndex((x) => x.id === item.id)
      if (idx >= 0) all[idx] = item
      else all.push(item)
      this._lsSet(store, all)
    }
    return item
  }

  async delete(store, id) {
    await this.ready
    if (this.db) {
      await this._idbDelete(store, id)
    } else {
      const all = this._lsGet(store).filter((x) => x.id !== id)
      this._lsSet(store, all)
    }
  }

  async bulkSave(store, items) {
    await this.ready
    if (this.db) {
      await this._idbClear(store)
      for (const item of items) await this._idbPut(store, item)
    } else {
      this._lsSet(store, items)
    }
  }

  async getSetting(key, defaultVal = null) {
    await this.ready
    try {
      const val = localStorage.getItem(`gs_setting_${key}`)
      return val !== null ? JSON.parse(val) : defaultVal
    } catch { return defaultVal }
  }

  async setSetting(key, value) {
    try { localStorage.setItem(`gs_setting_${key}`, JSON.stringify(value)) } catch (e) { console.error(e) }
  }

  async exportAll() {
    const [tasks, goals, reflections] = await Promise.all([
      this.getAll('tasks'),
      this.getAll('goals'),
      this.getAll('reflections'),
    ])
    return {
      tasks,
      goals,
      reflections,
      settings: {
        theme: await this.getSetting('theme', 'dark'),
        streak: await this.getSetting('streak', 0),
        lastActive: await this.getSetting('lastActive', ''),
      },
      exportedAt: new Date().toISOString(),
      version: '1.0.0',
    }
  }

  async importAll(data) {
    if (data.tasks) await this.bulkSave('tasks', data.tasks)
    if (data.goals) await this.bulkSave('goals', data.goals)
    if (data.reflections) await this.bulkSave('reflections', data.reflections)
    if (data.settings) {
      const s = data.settings
      if (s.theme) await this.setSetting('theme', s.theme)
      if (s.streak !== undefined) await this.setSetting('streak', s.streak)
      if (s.lastActive) await this.setSetting('lastActive', s.lastActive)
    }
  }

  async clearAll() {
    for (const store of STORES) {
      if (this.db) await this._idbClear(store)
      else localStorage.removeItem(`gs_${store}`)
    }
    const settingKeys = ['theme', 'streak', 'lastActive']
    settingKeys.forEach((k) => localStorage.removeItem(`gs_setting_${k}`))
  }
}

export const storage = new StorageService()
export default storage
