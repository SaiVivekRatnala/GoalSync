const USERS_KEY = 'goalsync_auth_users'
const SESSION_KEY = 'goalsync_auth_session'

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function normalizeUsername(username) {
  return username.trim().toLowerCase()
}

function randomId() {
  if (crypto?.randomUUID) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

async function sha256(value) {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function hashPassword(password, salt) {
  return sha256(`${salt}:${password}`)
}

function getUsers() {
  return readJSON(USERS_KEY, [])
}

function setUsers(users) {
  writeJSON(USERS_KEY, users)
}

function setSession(userId) {
  writeJSON(SESSION_KEY, { userId })
}

export function getCurrentSession() {
  const session = readJSON(SESSION_KEY, null)
  if (!session?.userId) return null
  const users = getUsers()
  return users.find((user) => user.id === session.userId) || null
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}

export async function registerAccount(username, password) {
  const cleanUsername = username.trim()
  if (cleanUsername.length < 3) {
    throw new Error('Username must be at least 3 characters long')
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long')
  }

  const normalized = normalizeUsername(cleanUsername)
  const users = getUsers()
  if (users.some((user) => user.usernameNormalized === normalized)) {
    throw new Error('This username is already taken')
  }

  const salt = randomId()
  const passwordHash = await hashPassword(password, salt)
  const user = {
    id: randomId(),
    username: cleanUsername,
    usernameNormalized: normalized,
    salt,
    passwordHash,
    createdAt: Date.now(),
  }

  users.push(user)
  setUsers(users)
  setSession(user.id)
  return user
}

export async function signIn(username, password) {
  const normalized = normalizeUsername(username)
  const users = getUsers()
  const user = users.find((entry) => entry.usernameNormalized === normalized)
  if (!user) throw new Error('Invalid username or password')

  const passwordHash = await hashPassword(password, user.salt)
  if (passwordHash !== user.passwordHash) {
    throw new Error('Invalid username or password')
  }

  setSession(user.id)
  return user
}

export function signOut() {
  clearSession()
}

export function getDisplayName(user) {
  return user?.username || 'Guest'
}
