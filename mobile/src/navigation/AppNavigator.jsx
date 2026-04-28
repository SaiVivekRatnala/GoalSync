import React from 'react'
import { View, Text } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import DashboardScreen from '../screens/DashboardScreen.jsx'
import TasksScreen from '../screens/TasksScreen.jsx'
import GoalsScreen from '../screens/GoalsScreen.jsx'
import FocusScreen from '../screens/FocusScreen.jsx'
import ProductivityScreen from '../screens/ProductivityScreen.jsx'
import { ReflectionScreen, SettingsScreen } from '../screens/SettingsScreen.jsx'
import { useApp } from '../context/AppContext.jsx'
import { useTheme } from '../components/UI.jsx'

const Tab = createBottomTabNavigator()
const Stack = createNativeStackNavigator()

const TAB_ICONS = {
  Dashboard: ['◈', '◈'],
  Tasks: ['✦', '✦'],
  Goals: ['◎', '◎'],
  Focus: ['◉', '◉'],
  More: ['⊞', '⊞'],
}

function TabIcon({ name, focused, color }) {
  const icons = TAB_ICONS[name] || ['●', '●']
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <Text style={{ fontSize: 18, color }}>{icons[focused ? 1 : 0]}</Text>
    </View>
  )
}

function MoreStack() {
  const t = useTheme()
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: t.bg2 }, headerTintColor: t.text, headerTitleStyle: { fontFamily: 'Syne_700Bold', fontSize: 16 } }}>
      <Stack.Screen name="Insights" component={ProductivityScreen} />
      <Stack.Screen name="Reflection" component={ReflectionScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  )
}

export default function AppNavigator() {
  const t = useTheme()
  const insets = useSafeAreaInsets()

  return (
    <NavigationContainer theme={{ dark: true, colors: { primary: t.accent, background: t.bg, card: t.bg2, text: t.text, border: t.border, notification: t.accent } }}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color }) => <TabIcon name={route.name} focused={focused} color={color} />,
          tabBarActiveTintColor: t.accent2,
          tabBarInactiveTintColor: t.text3,
          tabBarStyle: {
            backgroundColor: t.bg2,
            borderTopColor: t.border,
            borderTopWidth: 1,
            height: 56 + insets.bottom,
            paddingBottom: insets.bottom,
          },
          tabBarLabelStyle: { fontSize: 10, fontFamily: 'DMSans_500Medium', marginTop: 0 },
          headerStyle: { backgroundColor: t.bg2, shadowColor: 'transparent', elevation: 0, borderBottomWidth: 1, borderBottomColor: t.border },
          headerTintColor: t.text,
          headerTitleStyle: { fontFamily: 'Syne_700Bold', fontSize: 17 },
        })}>
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Tasks" component={TasksScreen} />
        <Tab.Screen name="Goals" component={GoalsScreen} />
        <Tab.Screen name="Focus" component={FocusScreen} />
        <Tab.Screen name="More" component={MoreStack} options={{ headerShown: false }} />
      </Tab.Navigator>
    </NavigationContainer>
  )
}
