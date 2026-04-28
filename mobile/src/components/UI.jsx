import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, TextInput, ScrollView, Animated } from 'react-native'
import { useApp } from '../context/AppContext.jsx'
import { radius, spacing, shadows } from '../utils/theme.js'

// ── useTheme ─────────────────────────────────────────────────────────────────
export function useTheme() {
  const { theme } = useApp()
  const { dark, light } = require('../utils/theme.js')
  return theme === 'light' ? light : dark
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style }) {
  const t = useTheme()
  return (
    <View style={[{ backgroundColor: t.surface, borderRadius: radius.md, borderWidth: 1, borderColor: t.border, padding: spacing.lg, marginBottom: spacing.md }, shadows.card, style]}>
      {children}
    </View>
  )
}

// ── SectionHeader ─────────────────────────────────────────────────────────────
export function SectionHeader({ title, subtitle, rightAction }) {
  const t = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: spacing.lg }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: 'Syne_800ExtraBold', fontSize: 22, color: t.text, lineHeight: 28 }}>{title}</Text>
        {subtitle && <Text style={{ fontSize: 13, color: t.text3, marginTop: 4 }}>{subtitle}</Text>}
      </View>
      {rightAction}
    </View>
  )
}

// ── Button ────────────────────────────────────────────────────────────────────
export function Button({ label, onPress, variant = 'default', icon, small, style, disabled }) {
  const t = useTheme()
  const isPrimary = variant === 'primary'
  const isDanger = variant === 'danger'
  const isGhost = variant === 'ghost'
  const bg = isPrimary ? t.accent : isDanger ? 'transparent' : isGhost ? 'transparent' : t.surface
  const border = isPrimary ? t.accent : isDanger ? t.red : t.border2
  const textColor = isPrimary ? '#fff' : isDanger ? t.red : t.text
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      style={[{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: 6, paddingHorizontal: small ? 10 : 16, paddingVertical: small ? 6 : 10,
        borderRadius: radius.sm, borderWidth: 1, borderColor: border, backgroundColor: bg,
        opacity: disabled ? 0.5 : 1,
      }, style]}
    >
      {icon && <Text style={{ fontSize: small ? 13 : 15 }}>{icon}</Text>}
      <Text style={{ color: textColor, fontFamily: 'DMSans_500Medium', fontSize: small ? 12 : 14 }}>{label}</Text>
    </TouchableOpacity>
  )
}

// ── Tag ───────────────────────────────────────────────────────────────────────
export function Tag({ label, variant = 'accent' }) {
  const t = useTheme()
  const colorMap = {
    high: [t.redBg, t.red],
    medium: [t.amberBg, t.amber],
    low: [t.greenBg, t.green],
    accent: [t.accentBg, t.accent2],
    blue: [t.blueBg, t.blue],
  }
  const [bg, color] = colorMap[variant] || colorMap.accent
  return (
    <View style={{ backgroundColor: bg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full }}>
      <Text style={{ fontSize: 11, fontFamily: 'DMSans_500Medium', color }}>{label}</Text>
    </View>
  )
}

// ── ProgressBar ───────────────────────────────────────────────────────────────
export function ProgressBar({ value = 0, height = 6, color }) {
  const t = useTheme()
  return (
    <View style={{ height, backgroundColor: t.surface3, borderRadius: 3, overflow: 'hidden' }}>
      <View style={{ height, width: `${Math.min(value, 100)}%`, backgroundColor: color || t.accent, borderRadius: 3 }} />
    </View>
  )
}

// ── StatCard ──────────────────────────────────────────────────────────────────
export function StatCard({ value, label, color, icon, trend }) {
  const t = useTheme()
  return (
    <View style={[{ flex: 1, backgroundColor: t.surface, borderRadius: radius.md, borderWidth: 1, borderColor: t.border, padding: spacing.lg, minHeight: 90 }, shadows.card]}>
      {icon && <Text style={{ position: 'absolute', right: 12, top: 12, fontSize: 20, opacity: 0.3 }}>{icon}</Text>}
      <Text style={{ fontFamily: 'Syne_800ExtraBold', fontSize: 28, color: color || t.accent2, lineHeight: 32 }}>{value}</Text>
      <Text style={{ fontSize: 10, color: t.text3, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: 'DMSans_400Regular' }}>{label}</Text>
      {trend && <Text style={{ fontSize: 10, color: t.text3, marginTop: 6 }}>{trend}</Text>}
    </View>
  )
}

// ── FormInput ─────────────────────────────────────────────────────────────────
export function FormInput({ label, value, onChange, placeholder, multiline, type, style }) {
  const t = useTheme()
  return (
    <View style={{ marginBottom: 14 }}>
      {label && <Text style={{ fontSize: 11, color: t.text3, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: 'DMSans_500Medium' }}>{label}</Text>}
      <TextInput
        value={String(value || '')}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={t.text3}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        keyboardType={type === 'number' ? 'numeric' : type === 'email' ? 'email-address' : 'default'}
        style={[{
          backgroundColor: t.bg2, borderWidth: 1, borderColor: t.border,
          borderRadius: radius.sm, padding: spacing.md, color: t.text,
          fontSize: 14, fontFamily: 'DMSans_400Regular',
          minHeight: multiline ? 80 : undefined,
          textAlignVertical: multiline ? 'top' : undefined,
        }, style]}
      />
    </View>
  )
}

// ── EmptyState ────────────────────────────────────────────────────────────────
export function EmptyState({ icon = '◈', title, actionLabel, onAction }) {
  const t = useTheme()
  return (
    <View style={{ alignItems: 'center', paddingVertical: 48, paddingHorizontal: 20 }}>
      <Text style={{ fontSize: 40, opacity: 0.5, marginBottom: 12 }}>{icon}</Text>
      <Text style={{ fontSize: 14, color: t.text3, textAlign: 'center', marginBottom: actionLabel ? 16 : 0 }}>{title}</Text>
      {actionLabel && <Button label={actionLabel} onPress={onAction} variant="primary" />}
    </View>
  )
}

// ── Toast Container ───────────────────────────────────────────────────────────
export function ToastContainer() {
  const { toasts } = useApp()
  const t = useTheme()
  if (toasts.length === 0) return null
  return (
    <View style={{ position: 'absolute', top: 60, left: 16, right: 16, zIndex: 999, gap: 8 }}>
      {toasts.map(toast => {
        const colors = { success: t.green, error: t.red, warning: t.amber, info: t.accent2 }
        const color = colors[toast.type] || colors.info
        return (
          <View key={toast.id} style={[{ backgroundColor: t.surface, borderRadius: radius.md, padding: 14, borderLeftWidth: 3, borderLeftColor: color }, shadows.modal]}>
            <Text style={{ fontSize: 13, fontFamily: 'DMSans_500Medium', color, marginBottom: 2 }}>{toast.title}</Text>
            {toast.message ? <Text style={{ fontSize: 12, color: t.text2 }}>{toast.message}</Text> : null}
          </View>
        )
      })}
    </View>
  )
}

// ── Checkbox ──────────────────────────────────────────────────────────────────
export function Checkbox({ checked, onPress }) {
  const t = useTheme()
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}
      style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: checked ? t.green : t.border2, backgroundColor: checked ? t.green : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
      {checked && <Text style={{ color: '#fff', fontSize: 11, fontFamily: 'DMSans_500Medium' }}>✓</Text>}
    </TouchableOpacity>
  )
}
