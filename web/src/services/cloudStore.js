import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() || ''
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || ''
const APP_SCOPE = 'goalsync-web'
const TABLE_NAME = 'goalsync_items'

let client = null

function getClient() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return client
}

function buildRow(store, itemId, payload) {
  const normalized = payload && typeof payload === 'object'
    ? { ...payload }
    : payload

  return {
    scope: APP_SCOPE,
    store,
    item_id: String(itemId),
    payload: normalized,
    updated_at: new Date().toISOString(),
  }
}

function normalizeRemotePayload(row) {
  if (!row) return null
  const payload = row.payload ?? null
  if (payload && typeof payload === 'object') {
    return {
      ...payload,
      id: row.item_id,
      updatedAt: payload.updatedAt || Date.parse(row.updated_at || '') || Date.now(),
    }
  }
  return payload
}

export function isCloudSyncEnabled() {
  return Boolean(getClient())
}

export async function getRemoteCollection(store) {
  const supabase = getClient()
  if (!supabase) return []

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('item_id,payload,updated_at')
    .eq('scope', APP_SCOPE)
    .eq('store', store)
    .order('updated_at', { ascending: true })

  if (error) throw error
  return (data || []).map(normalizeRemotePayload).filter(Boolean)
}

export async function upsertRemoteItem(store, item) {
  const supabase = getClient()
  if (!supabase) return null
  const row = buildRow(store, item.id, item)
  const { error } = await supabase.from(TABLE_NAME).upsert(row, { onConflict: 'scope,store,item_id' })
  if (error) throw error
  return row
}

export async function deleteRemoteItem(store, id) {
  const supabase = getClient()
  if (!supabase) return null
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('scope', APP_SCOPE)
    .eq('store', store)
    .eq('item_id', String(id))

  if (error) throw error
}

export async function replaceRemoteCollection(store, items) {
  const supabase = getClient()
  if (!supabase) return null
  const rows = items.map((item) => buildRow(store, item.id, item))

  const { error: deleteError } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('scope', APP_SCOPE)
    .eq('store', store)

  if (deleteError) throw deleteError

  if (rows.length === 0) return []

  const { error } = await supabase.from(TABLE_NAME).upsert(rows, { onConflict: 'scope,store,item_id' })
  if (error) throw error
  return rows
}

export async function getRemoteSetting(key) {
  const supabase = getClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('payload,updated_at')
    .eq('scope', APP_SCOPE)
    .eq('store', 'settings')
    .eq('item_id', key)
    .maybeSingle()

  if (error) throw error
  return data?.payload ?? null
}

export async function setRemoteSetting(key, value) {
  const supabase = getClient()
  if (!supabase) return null

  const row = buildRow('settings', key, value)
  const { error } = await supabase.from(TABLE_NAME).upsert(row, { onConflict: 'scope,store,item_id' })
  if (error) throw error
  return row
}

export async function deleteRemoteSetting(key) {
  const supabase = getClient()
  if (!supabase) return null
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('scope', APP_SCOPE)
    .eq('store', 'settings')
    .eq('item_id', key)

  if (error) throw error
}

export async function clearRemoteAll() {
  const supabase = getClient()
  if (!supabase) return null
  const { error } = await supabase.from(TABLE_NAME).delete().eq('scope', APP_SCOPE)
  if (error) throw error
}
