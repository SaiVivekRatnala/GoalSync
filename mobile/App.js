import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, StatusBar } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import * as SplashScreen from 'expo-splash-screen'
import * as Font from 'expo-font'
import { Syne_400Regular, Syne_700Bold, Syne_800ExtraBold } from '@expo-google-fonts/syne'
import { DMSans_400Regular, DMSans_500Medium, DMSans_300Light } from '@expo-google-fonts/dm-sans'
import { AppProvider, useApp } from './src/context/AppContext.jsx'
import AppNavigator from './src/navigation/AppNavigator.jsx'
import { ToastContainer, useTheme } from './src/components/UI.jsx'

SplashScreen.preventAutoHideAsync()

function AppContent() {
  const { loading, theme } = useApp()
  const t = useTheme()

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0a0a0f', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: 'Syne_800ExtraBold', fontSize: 32, color: '#9b7dff', marginBottom: 8 }}>GoalSync</Text>
        <Text style={{ fontSize: 13, color: '#606078' }}>Loading your workspace...</Text>
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <StatusBar barStyle={theme === 'light' ? 'dark-content' : 'light-content'} backgroundColor={t.bg2} />
      <AppNavigator />
      <ToastContainer />
    </View>
  )
}

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false)

  useEffect(() => {
    async function loadFonts() {
      try {
        await Font.loadAsync({
          Syne_400Regular, Syne_700Bold, Syne_800ExtraBold,
          DMSans_400Regular, DMSans_500Medium, DMSans_300Light,
        })
      } catch (e) {
        console.warn('Font load error:', e)
      } finally {
        setFontsLoaded(true)
        await SplashScreen.hideAsync()
      }
    }
    loadFonts()
  }, [])

  if (!fontsLoaded) return null

  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </SafeAreaProvider>
  )
}
