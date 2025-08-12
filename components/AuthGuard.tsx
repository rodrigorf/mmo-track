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
  const [isValidating, setIsValidating] = useState(false);

  // Verifica se a rota atual é pública
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

  useEffect(() => {
    const validateSession = async () => {
      try {
        setIsValidating(true);
        console.log('🔐 AuthGuard: Validando sessão para rota:', pathname);

        // Verifica se há sessão ativa no Supabase
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.log('❌ AuthGuard: Erro ao verificar sessão:', error);
          throw error;
        }

        if (session?.user) {
          console.log('✅ AuthGuard: Sessão válida encontrada');
          
          // Se não temos user no store, carrega os dados
          if (!user || user.id !== session.user.id) {
            console.log('📥 AuthGuard: Carregando dados do usuário...');
            
            const { data: userData } = await supabase
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .single();
              
            if (userData) {
              // Carrega avatar ativo se existir
              let avatarUrl = null;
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
                if (avatarData?.url) {
                  avatarUrl = avatarData.url;
                }
              }
              
              setUser({ ...userData, avatar_url: avatarUrl });
              console.log('👤 AuthGuard: Dados do usuário carregados');
            }
          }
          
          // Se está numa rota pública mas tem sessão válida, redireciona para home
          if (isPublicRoute && pathname !== '/+not-found') {
            console.log('🏠 AuthGuard: Usuário logado em rota pública, redirecionando para home');
            router.replace('/home');
            return;
          }
        } else {
          console.log('🚫 AuthGuard: Nenhuma sessão encontrada');
          
          // Limpa dados do usuário se não há sessão
          if (user) {
            console.log('🧹 AuthGuard: Limpando dados do usuário');
            logout();
          }
          
          // Se está numa rota protegida sem sessão, redireciona para login
          if (!isPublicRoute) {
            console.log('🔒 AuthGuard: Rota protegida sem autenticação, redirecionando para login');
            router.replace('/');
            return;
          }
        }
      } catch (error) {
        console.log('❌ AuthGuard: Erro na validação:', error);
        
        // Em caso de erro, limpa dados e vai para login se necessário
        if (user) {
          logout();
        }
        
        if (!isPublicRoute) {
          router.replace('/');
          return;
        }
      } finally {
        setIsValidating(false);
        setIsLoading(false);
      }
    };

    validateSession();
  }, [pathname, user, setUser, logout, router, isPublicRoute]);

  // Listener para mudanças de auth state
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 AuthGuard: Auth state changed:', event);
        
        if (event === 'SIGNED_OUT') {
          console.log('👋 AuthGuard: Usuário fez logout');
          logout();
          if (!isPublicRoute) {
            router.replace('/');
          }
        } else if (event === 'SIGNED_IN' && session?.user) {
          console.log('👋 AuthGuard: Usuário fez login');
          // Os dados serão carregados pelo validateSession na próxima renderização
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [logout, router, isPublicRoute]);

  // Loading state
  if (isLoading || isValidating) {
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
