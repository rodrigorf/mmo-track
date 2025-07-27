import { useEffect, useState, useCallback } from 'react';
import { Stack, SplashScreen as ExpoSplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import CustomSplashScreen from '@/components/SplashScreen'; // Renamed to avoid conflict
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import { CustomToast } from '@/components/CustomToast'
import React from 'react';

// Prevent the splash screen from auto-hiding before asset loading is complete.
ExpoSplashScreen.preventAutoHideAsync();
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'https://56302897a2b6503b0178dbd6370fad6e@o4509741905477632.ingest.us.sentry.io/4509741909409792',

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // spotlight: __DEV__,
});

export default Sentry.wrap(function RootLayout() {
  console.log('RootLayout rendered');
  const [appIsReady, setAppIsReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setAppIsReady(true);
    }, 3000);
  }, []);

  const onSplashFinish = async () => {
    setShowSplash(false);
    await ExpoSplashScreen.hideAsync();
  };

  const onLayoutRootView = useCallback(() => {
    // Não chame ExpoSplashScreen.hideAsync() aqui!
  }, [appIsReady]);

  if (!appIsReady || showSplash) {
    return <CustomSplashScreen onFinish={onSplashFinish} />;
  }

  return (
    <View onLayout={onLayoutRootView} style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="register" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="select-avatar" />
        <Stack.Screen name="profile/[userId]" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
      
      <Toast
        config={{
          success: (props) => <CustomToast {...props} />,
          error: (props) => <CustomToast {...props} />,
        }}
      />
    </View>
  );
});