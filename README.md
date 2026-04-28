# GoalSync — Smart Offline Task Scheduler & Goal Planner

> Production-level, zero-cost, offline-first productivity app built as a **PWA** (React + Vite) and **Mobile App** (React Native + Expo)

---

## 📁 Project Structure

```
goalsync/
├── web/                          # React PWA (Vite)
│   ├── public/                   # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── UI.jsx            # Shared UI: Toast, Modal, Card, Tag, etc.
│   │   │   ├── Sidebar.jsx       # Collapsible nav sidebar
│   │   │   └── TaskModal.jsx     # Task create/edit modal + TaskItem
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx     # Overview, stats, quick actions
│   │   │   ├── Tasks.jsx         # Full task manager with filters
│   │   │   ├── Goals.jsx         # Goal planner with smart breakdown
│   │   │   ├── Calendar.jsx      # Monthly calendar view
│   │   │   ├── FocusMode.jsx     # Pomodoro-style deep work timer
│   │   │   ├── Productivity.jsx  # Insights, heatmap, charts
│   │   │   └── ReflectionBackup.jsx # Daily reflection + data backup
│   │   ├── hooks/
│   │   │   └── useGoalSync.js    # useTasks, useTaskStats, useGoalStats
│   │   ├── context/
│   │   │   └── AppContext.jsx    # Global state via useReducer + IndexedDB
│   │   ├── storage/
│   │   │   └── db.js             # IndexedDB service with localStorage fallback
│   │   ├── services/
│   │   │   └── notifications.js  # Web Notification API + reminder scheduler
│   │   ├── utils/
│   │   │   └── goalBreakdown.js  # Smart goal→milestone→task generator
│   │   ├── App.jsx               # Shell, routing, seed data
│   │   ├── main.jsx              # React entry + SW registration
│   │   └── index.css             # Design tokens, CSS utilities
│   ├── index.html
│   ├── vite.config.js            # Vite + PWA plugin
│   ├── tailwind.config.js
│   └── package.json
│
└── mobile/                       # React Native + Expo
    ├── src/
    │   ├── components/
    │   │   ├── UI.jsx            # RN components: Card, Button, Tag, etc.
    │   │   └── TaskModal.jsx     # Bottom-sheet task modal + TaskItem
    │   ├── screens/
    │   │   ├── DashboardScreen.jsx
    │   │   ├── TasksScreen.jsx
    │   │   ├── GoalsScreen.jsx
    │   │   ├── FocusScreen.jsx   # SVG ring timer with Vibration
    │   │   ├── ProductivityScreen.jsx
    │   │   └── SettingsScreen.jsx # Reflection + Settings/Backup
    │   ├── navigation/
    │   │   └── AppNavigator.jsx  # Bottom tabs + native stack
    │   ├── context/
    │   │   └── AppContext.jsx    # Same logic as web, uses AsyncStorage
    │   ├── storage/
    │   │   └── mobileStorage.js  # AsyncStorage CRUD helpers
    │   ├── services/
    │   │   └── mobileNotifications.js # expo-notifications scheduler
    │   └── utils/
    │       ├── goalBreakdown.js  # Shared goal breakdown engine
    │       └── theme.js          # Design tokens (dark/light)
    ├── App.js                    # Root: fonts, splash, SafeArea
    ├── app.json                  # Expo config
    ├── babel.config.js
    └── package.json
```

---

## 🚀 Web App — Setup

### Prerequisites
- Node.js 18+

### Install & Run
```bash
cd goalsync/web
npm install
npm run dev
# Opens at http://localhost:5173
```

### Build for Production
```bash
npm run build
# Output in dist/ — deploy anywhere (Netlify, Vercel, GitHub Pages)
```

### PWA Install
After building and deploying:
1. Visit the site in Chrome/Edge
2. Click the **install icon** in the address bar
3. App installs as a standalone window with full offline support

---

## 📱 Mobile App — Setup

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS/Android)

### Install & Run
```bash
cd goalsync/mobile
npm install
npx expo start
```

Scan the QR code with **Expo Go** on your phone.

### Build for Production
```bash
# Android APK
npx expo build:android

# iOS (requires Apple Developer account)
npx expo build:ios

# Using EAS (recommended)
npm install -g eas-cli
eas build --platform all
```

### Add Google Fonts (required for proper fonts)
```bash
npx expo install @expo-google-fonts/syne @expo-google-fonts/dm-sans
```

---

## ✦ Feature Overview

| Feature | Web | Mobile |
|---------|-----|--------|
| Task CRUD with priority/category | ✅ | ✅ |
| Local notifications / reminders | ✅ Browser API | ✅ expo-notifications |
| Smart goal breakdown | ✅ | ✅ |
| Focus mode (SVG timer) | ✅ | ✅ React Native SVG |
| Calendar view | ✅ | ✅ |
| Productivity heatmap | ✅ | ✅ |
| Daily reflection | ✅ | ✅ |
| Streak tracking | ✅ | ✅ |
| Dark / Light mode | ✅ | ✅ |
| Offline-first storage | ✅ IndexedDB | ✅ AsyncStorage |
| Export / Import JSON | ✅ | ✅ Share API |
| PWA installable | ✅ | N/A |
| Background notifications | ✅ Service Worker | ✅ Expo |

---

## 🧠 Smart Goal Breakdown — How It Works

When you type a goal like **"Prepare for placements in 60 days"**:

1. **Day parser** extracts `60` → calculates 8 weeks
2. **Keyword detector** matches `placements` → selects `placement` template
3. **Template engine** maps 7 predefined phases (DSA → System Design → Portfolio → Mock Interviews → Final Prep)
4. Each phase gets 5 daily tasks
5. Output: 7 milestones × 5 tasks = **35 actionable items**

Supported templates: `placement`, `fitness`, `learning`, `default`

---

## 🔔 Notification System

**Web**: Uses `Notification` API + `setTimeout` scheduling. Requests permission on first task with reminder.

**Mobile**: Uses `expo-notifications` with `scheduleNotificationAsync` for precise `Date`-based triggers. Persists across app restarts.

Both support:
- Reminder offset: At time, 5min, 15min, 30min, 1hr before
- Streak reminder at 8pm daily
- Session complete notification from Focus Mode

---

## 💾 Storage Architecture

### Web (IndexedDB)
```
goalsync_db (IndexedDB)
├── tasks        { id, title, priority, category, dueDate, ... }
├── goals        { id, title, milestones[], progress, ... }
├── reflections  { id, date, accomplished, challenges, mood }
├── settings     (localStorage: theme, streak, lastActive)
└── logs         (reserved for future)
```

### Mobile (AsyncStorage)
Same schema, prefixed with `goalsync_`, stored as JSON strings.

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary | `#7c5cfc` |
| Accent Light | `#9b7dff` |
| Green (success) | `#22d196` |
| Amber (warning) | `#f5a623` |
| Red (danger) | `#ff5e5e` |
| Font Display | Syne 700/800 |
| Font Body | DM Sans 400/500 |

---

## 🔮 Future Scaling Ideas

1. **Cloud Sync** — Supabase/Firebase with conflict resolution
2. **Team Goals** — Shared goals with multiple contributors
3. **AI Integration** — GPT-powered task suggestions and breakdown
4. **Widgets** — iOS/Android home screen widgets via Expo Widgets
5. **Calendar Integration** — Google Calendar / Apple Calendar sync
6. **Pomodoro Statistics** — Track focus sessions over time
7. **Tags System** — Free-form tagging beyond categories
8. **Recurring Tasks** — Daily/weekly/monthly task repetition
9. **Time Blocking** — Visual drag-drop schedule builder
10. **Export to PDF** — Weekly/monthly productivity reports

---

## 🧪 Testing Checklist

- [ ] Create task with reminder → verify notification fires
- [ ] Complete 3+ tasks in a day → verify streak increments
- [ ] Create goal "Prepare for X in 30 days" → verify 4–5 milestones generated
- [ ] Toggle milestones → verify % progress updates
- [ ] Export JSON → Import on fresh load → verify data restored
- [ ] Toggle dark/light mode → verify persists on reload
- [ ] Kill app → reopen → verify all data intact (offline test)
- [ ] Install as PWA → verify works with no internet

---

Built with ❤️ — 100% offline, zero cost, zero backend.
