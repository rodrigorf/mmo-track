import { useEffect, useState, useCallback } from 'react';
import { Stack, SplashScreen as ExpoSplashScreen, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import CustomSplashScreen from '@/components/SplashScreen'; // Renamed to avoid conflict
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import { CustomToast } from '@/components/CustomToast'
import useFrameworkReady from '@/hooks/useFrameworkReady'
import { useFrameworkReady } from '@/hooks/useFrameworkReady';

// Prevent the splash screen from auto-hiding before asset loading is complete.
ExpoSplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [appIsReady, setAppIsReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  const { isReady } = useFrameworkReady();

  useEffect(() => {
    setTimeout(() => {
      setAppIsReady(true);
    }, 3000);
  }, [appIsReady]);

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
}
