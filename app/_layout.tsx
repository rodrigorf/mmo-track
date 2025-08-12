import { useEffect, useState, useCallback } from 'react';
import { Stack, SplashScreen as ExpoSplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import { CustomToast } from '@/components/CustomToast'
import AuthGuard from '@/components/AuthGuard';
import React from 'react';

// Prevent auto-hide initially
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
  const [appIsReady, setAppIsReady] = useState(false);

  // Inicialização básica do app
  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('🚀 App inicializando...');
        
        // Esconde splash screen nativo
        await ExpoSplashScreen.hideAsync();
        
        setAppIsReady(true);
        console.log('✅ App inicializado');
      } catch (error) {
        console.log('❌ Erro durante inicialização:', error);
        setAppIsReady(true);
      }
    };

    initializeApp();
  }, []);

  const onLayoutRootView = useCallback(() => {
    // Layout pronto
  }, [appIsReady]);

  if (!appIsReady) {
    return null; // Não mostra nada durante inicialização
  }

  return (
    <AuthGuard>
      <View onLayout={onLayoutRootView} style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="home" />
          <Stack.Screen name="add-game" />
          <Stack.Screen name="news" />
          <Stack.Screen name="ranking" />
          <Stack.Screen name="achievements" />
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
            warning: (props) => <CustomToast {...props} />,
          }}
        />
      </View>
    </AuthGuard>
  );
});