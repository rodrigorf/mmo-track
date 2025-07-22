import { useEffect, useState, useCallback } from 'react';
import { Stack, SplashScreen as ExpoSplashScreen, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import useFrameworkReady from '@/hooks/useFrameworkReady';
import CustomSplashScreen from '@/components/SplashScreen'; // Renamed to avoid conflict
import { View } from 'react-native';

// Prevent the splash screen from auto-hiding before asset loading is complete.
ExpoSplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { isReady } = useFrameworkReady();
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    if (isReady) {
      // Simulate any additional loading if needed, then set appIsReady to true
      // For now, just set it true when framework is ready
      setAppIsReady(true);
    }
  }, [isReady]);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      // This tells the splash screen to hide immediately! If we had a custom splash screen,
      // we would hide it at the end of the splash screen animation.
      await ExpoSplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return <CustomSplashScreen onFinish={async () => {
      // Once the custom splash screen animation finishes, hide the Expo splash screen
      // and navigate to the main app content.
      await ExpoSplashScreen.hideAsync();
      //router.replace('/(tabs)'); // Navigate to your main app route
    }} />;
  }

  return (
    <View onLayout={onLayoutRootView} style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="register" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="profile/[userId]" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </View>
  );
}
