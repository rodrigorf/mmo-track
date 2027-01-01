import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'expo-router';
import { useUserStore } from '@/store/userStore';
import { supabase } from '@/supabase/supabase';
import { View, Text, ActivityIndicator } from 'react-native';

interface AuthGuardProps {
  children: React.ReactNode;
}

// Rotas que NÃO precisam de autenticação
const PUBLIC_ROUTES = [
  '/',           // Login
  '/register',   // Registro
  '/+not-found', // 404
];


export default function AuthGuard({ children }: AuthGuardProps) {
  const { user, setUser, logout } = useUserStore();
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [hasValidated, setHasValidated] = useState(false);

  // Verifica se a rota atual é pública
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

  // Validação inicial da sessão - executa apenas uma vez
  useEffect(() => {
    if (hasValidated) return;

    const validateSession = async () => {
      try {
        console.log('🔐 AuthGuard: Validando sessão para rota:', pathname);

        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (session?.user) {
          console.log('✅ AuthGuard: Sessão válida encontrada');
          if (!user || user.id !== session.user.id) {
            const { data: userData } = await supabase
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .single();
            let avatarUrl = null;
            if (userData) {
              const { data: activeAvatar } = await supabase
                .from('user_avatars')
                .select('avatar_id')
                .eq('user_id', session.user.id)
                .eq('is_active', true)
                .single();
              if (activeAvatar?.avatar_id) {
                const { data: avatarData } = await supabase
                  .from('avatars')
                  .select('url')
                  .eq('id', activeAvatar.avatar_id)
                  .single();
                if (avatarData?.url) avatarUrl = avatarData.url;
              }
              setUser({ ...userData, avatar_url: avatarUrl });
            }
          }
          // Só redireciona se realmente não está na home
          if (isPublicRoute && pathname !== '/+not-found' && pathname !== '/home') {
            router.replace('/home');
            return;
          }
        } else {
          if (user) logout();
          if (!isPublicRoute) {
            router.replace('/');
            return;
          }
        }
  } catch {
        if (user) logout();
        if (!isPublicRoute) {
          router.replace('/');
          return;
        }
      } finally {
        setIsLoading(false);
        setHasValidated(true);
      }
    };
    validateSession();
  }, []); // Executa apenas uma vez

  // Listener para mudanças de auth state - executa apenas uma vez
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event) => {
        if (event === 'SIGNED_OUT') {
          logout();
          router.replace('/');
        }
      }
    );
    return () => subscription.unsubscribe();
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: '#667eea'
      }}>
        <ActivityIndicator size="large" color="white" />
        <Text style={{ 
          color: 'white', 
          marginTop: 16, 
          fontSize: 16 
        }}>
          Loading...
        </Text>
      </View>
    );
  }

  return <>{children}</>;
}
