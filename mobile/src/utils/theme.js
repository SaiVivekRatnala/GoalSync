// GoalSync Mobile – Design System

export const dark = {
  bg: '#0a0a0f',
  bg2: '#111118',
  bg3: '#16161e',
  bg4: '#1c1c26',
  surface: '#1e1e2a',
  surface2: '#252535',
  surface3: '#2d2d40',
  border: '#2a2a3a',
  border2: '#3a3a50',
  text: '#f0f0f8',
  text2: '#a0a0b8',
  text3: '#606078',
  accent: '#7c5cfc',
  accent2: '#9b7dff',
  accentBg: 'rgba(124,92,252,0.12)',
  green: '#22d196',
  greenBg: 'rgba(34,209,150,0.1)',
  amber: '#f5a623',
  amberBg: 'rgba(245,166,35,0.1)',
  red: '#ff5e5e',
  redBg: 'rgba(255,94,94,0.1)',
  blue: '#5eaeff',
  blueBg: 'rgba(94,174,255,0.1)',
  pink: '#ff7eb3',
  pinkBg: 'rgba(255,126,179,0.1)',
}

export const light = {
  ...dark,
  bg: '#f4f3ff',
  bg2: '#ede9ff',
  bg3: '#e6e2ff',
  bg4: '#ddd8ff',
  surface: '#ffffff',
  surface2: '#f8f7ff',
  surface3: '#f0eeff',
  border: '#ddd8ff',
  border2: '#ccc5f5',
  text: '#1a1830',
  text2: '#4a4470',
  text3: '#8880b0',
  accentBg: 'rgba(124,92,252,0.08)',
  greenBg: 'rgba(34,209,150,0.08)',
  amberBg: 'rgba(245,166,35,0.08)',
  redBg: 'rgba(255,94,94,0.08)',
  blueBg: 'rgba(94,174,255,0.08)',
  pinkBg: 'rgba(255,126,179,0.08)',
}

export const typography = {
  display: { fontFamily: 'Syne_700Bold' },
  displayBold: { fontFamily: 'Syne_800ExtraBold' },
  body: { fontFamily: 'DMSans_400Regular' },
  bodyMedium: { fontFamily: 'DMSans_500Medium' },
}

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28,
}

export const radius = {
  sm: 8, md: 12, lg: 16, xl: 20, full: 999,
}

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  modal: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
}
