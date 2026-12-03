import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { View, ActivityIndicator } from 'react-native';
import { Palette } from '@/constants/theme';
import { DashboardColors } from '@/constants/dashboard-theme';
import { completeOnboarding } from '@/lib/onboarding-preference';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { session, loading } = useAuth();
  const signedIn = Boolean(session);

  useEffect(() => {
    if (signedIn) {
      void completeOnboarding();
    }
  }, [signedIn]);

  useEffect(() => {
    if (!loading) void SplashScreen.hideAsync();
  }, [loading]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Palette.deepNavy,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <ActivityIndicator size="large" color={Palette.gold} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: signedIn ? DashboardColors.canvas : Palette.deepNavy },
    }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="airtime" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="data" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="electricity" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="cable" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="referrals" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen
          name="fund-wallet"
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <StatusBar style="light" />
          <RootNavigator />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
