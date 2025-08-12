import { useEffect, useState, useCallback } from 'react';
import { useUserStore } from '@/store/userStore';
import { supabase } from '@/supabase/supabase';
import { useRouter } from 'expo-router';
import { Stack, SplashScreen as ExpoSplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import { CustomToast } from '@/components/CustomToast'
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
  const router = useRouter();
  const { setUser } = useUserStore();

  // Inicialização do app - executa apenas uma vez
  useEffect(() => {
    let isMounted = true;
    
    const initializeApp = async () => {
      try {
        console.log('🚀 Inicializando app...');
        
        // Esconde splash screen nativo
        await ExpoSplashScreen.hideAsync();
        
        // Verifica se há sessão ativa
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && isMounted) {
          console.log('✅ Usuário logado encontrado, carregando dados...');
          
          const { data: userData } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (userData && isMounted) {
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
            console.log('🏠 Redirecionando para home...');
            router.replace('/home');
          }
        } else if (isMounted) {
          console.log('🔑 Nenhuma sessão encontrada');
          // NÃO faz redirecionamento, deixa o Expo Router gerenciar
        }
      } catch (error) {
        console.log('❌ Erro durante inicialização:', error);
        // NÃO faz redirecionamento em caso de erro
      } finally {
        if (isMounted) {
          setAppIsReady(true);
          console.log('✅ App inicializado');
        }
      }
    };

    initializeApp();

    return () => {
      isMounted = false;
    };
  }, []); // Array vazio para executar apenas uma vez

  const onLayoutRootView = useCallback(() => {
    // Layout pronto
  }, [appIsReady]);

  if (!appIsReady) {
    return null; // Não mostra nada durante inicialização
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