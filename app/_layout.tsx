import { useEffect, useState, useCallback } from 'react';
import { useUserStore } from '@/store/userStore';
import { supabase } from '@/supabase/supabase';
import { useRouter } from 'expo-router';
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
  const router = useRouter();
  const { setUser, user } = useUserStore();

  // Redireciona para login se não houver usuário autenticado
  useEffect(() => {
    console.log('🔍 Layout effect - appIsReady:', appIsReady, 'showSplash:', showSplash, 'user:', user);
    if (appIsReady && !showSplash && (!user || !user.id)) {
      console.log('🚀 Redirecionando para login...');
      // Estratégia simples que funciona em web e mobile
      setTimeout(() => {
        router.replace('/');
        console.log('✅ Replace executado');
      }, 100);
    }
  }, [appIsReady, showSplash, user, router]);

  // Restaura sessão do usuário ao abrir o app
  useEffect(() => {
    let isMounted = true;
    let timeoutId: NodeJS.Timeout | null = null;
    // Mostra a splash por 2.5s SEMPRE
    timeoutId = setTimeout(() => {
      if (isMounted) {
        setAppIsReady(true);
        setShowSplash(false);
        ExpoSplashScreen.hideAsync();
        // Após liberar splash, checa sessão e redireciona
        setTimeout(async () => {
          try {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
              const { data: userData } = await supabase
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();
              if (userData) {
                let avatarUrl = null;
                const { data: activeAvatar } = await supabase
                  .from('user_avatars')
                  .select('avatar_id')
                  .eq('user_id', session.user.id)
                  .eq('is_active', true)
                  .single();
                if (activeAvatar && activeAvatar.avatar_id) {
                  const { data: avatarData } = await supabase
                    .from('avatars')
                    .select('url')
                    .eq('id', activeAvatar.avatar_id)
                    .single();
                  if (avatarData && avatarData.url) {
                    avatarUrl = avatarData.url;
                  }
                }
                setUser({ ...userData, avatar_url: avatarUrl });
                if (router && router.replace) {
                  router.replace('/home');
                }
              }
            }
          } catch {}
        }, 100);
      }
    }, 2500);
    return () => {
      isMounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [setUser, router]);



  // O onSplashFinish agora só serve para animação, não controla mais o fluxo de sessão
  const onSplashFinish = async () => {};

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
  );
});