import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useUserStore } from '@/store/userStore';
import { supabase } from '@/supabase/supabase';

export default function LoginScreen() {
  const router = useRouter();
  const { setUser } = useUserStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Limites baseados no Supabase Auth
  const EMAIL_MAX_LENGTH = 255;
  const PASSWORD_MAX_LENGTH = 72; // BCrypt limit usado pelo Supabase

  // Verifica se já existe sessão ativa ao carregar a tela
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          console.log('👤 Usuário já logado detectado na tela de login, redirecionando...');
          router.replace('/home');
        }
      } catch (error) {
        console.log('Erro ao verificar sessão:', error);
      }
    };

    checkSession();
  }, [router]);

  // Handle deep links para OAuth
  useEffect(() => {
    const handleDeepLink = (url: string) => {
      console.log('Deep link recebido:', url);
      // O Supabase vai processar automaticamente o callback
    };

    // Listener para deep links
    const linkingListener = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });

    // Verifica se o app foi aberto com um deep link
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });

    return () => {
      linkingListener?.remove();
    };
  }, []);

  // Funções de validação
  const handleEmailChange = (text: string) => {
    if (text.length <= EMAIL_MAX_LENGTH) {
      setEmail(text);
    } else {
      Toast.show({
        type: 'warning',
        text1: 'Email too long',
        text2: `Email must be ${EMAIL_MAX_LENGTH} characters or less`,
        position: 'top',
      });
    }
  };

  const handlePasswordChange = (text: string) => {
    if (text.length <= PASSWORD_MAX_LENGTH) {
      setPassword(text);
    } else {
      Toast.show({
        type: 'warning',
        text1: 'Password too long',
        text2: `Password must be ${PASSWORD_MAX_LENGTH} characters or less`,
        position: 'top',
      });
    }
  };

    // Listener para login social: cria usuário em public.users se não existir e faz login automático
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        // Verifica se já existe na public.users
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (!userData) {
          // Cria usuário na public.users
          const { error: insertError } = await supabase
            .from('users')
            .insert({
              id: session.user.id,
              email: session.user.email,
              tag: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
            });
          if (insertError) {
            Toast.show({
              type: 'error',
              text1: 'Erro',
              text2: 'Falha ao criar usuário.',
              position: 'top',
            });
            return;
          }
        }
        // Busca dados completos do usuário
        const { data: userDataFinal } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();
        // Busca avatar ativo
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
        setUser({
          ...userDataFinal,
          avatar_url: avatarUrl,
        });
        router.replace('/home');
      }
    });
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [setUser, router]);

  const handleLogin = async () => {
    setLoading(true);
    const { error, data } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);

    if (error || !data.user) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Invalid email or password.',
        position: 'top',
      });
      return;
    }

    // Busca dados do usuário (sem join avatars)
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();

      if (userError || !userData) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'User not found in users table.',
        position: 'top',
      });
      return;
    }

    // Busca avatar ativo do usuário
    let avatarUrl = null;
    const { data: activeAvatar, error: avatarError } = await supabase
      .from('user_avatars')
      .select('avatar_id')
      .eq('user_id', userData.id)
      .eq('is_active', true)
      .single();
    if (!avatarError && activeAvatar && activeAvatar.avatar_id) {
      const { data: avatarData, error: avatarDataError } = await supabase
        .from('avatars')
        .select('url')
        .eq('id', activeAvatar.avatar_id)
        .single();
      if (!avatarDataError && avatarData && avatarData.url) {
        avatarUrl = avatarData.url;
      }
    }

    // Salvar no store/contexto
    setUser({
      ...userData,
      avatar_url: avatarUrl,
    });

    router.replace('/home');
  };

  // Login social (Google)
  const handleSocialLogin = async () => {
    console.log('Google login button clicked');
    
    try {
      let redirectTo;
      
      if (Platform.OS === 'web') {
        redirectTo = window.location.origin;
      } else {
        // Para mobile, usar o scheme customizado
        redirectTo = Linking.createURL('/');
      }
      
      console.log('Redirect URL:', redirectTo);
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });
      
      if (error) {
        console.log('Google OAuth error:', error.message, error);
        Toast.show({
          type: 'error',
          text1: 'Erro',
          text2: error.message || 'Falha ao conectar com Google.',
          position: 'top',
        });
      } else {
        console.log('OAuth iniciado com sucesso');
      }
    } catch (err) {
      console.error('OAuth error:', err);
      Toast.show({
        type: 'error',
        text1: 'Erro',
        text2: 'Erro inesperado no login com Google.',
        position: 'top',
      });
    }
  };

  return (
    
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <View style={styles.logoContainer}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>M</Text>
            </View>
            <Text style={styles.title}>MMOTrack</Text>
            <Text style={styles.subtitle}>Your MMO progress diary</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={handleEmailChange}
                placeholder="your@email.com"
                placeholderTextColor="#9ca3af"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={EMAIL_MAX_LENGTH}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={handlePasswordChange}
                placeholder="••••••••"
                placeholderTextColor="#9ca3af"
                secureTextEntry
                maxLength={PASSWORD_MAX_LENGTH}
              />
            </View>

            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={styles.loginButton}
                onPress={handleLogin}
                disabled={loading}
              >
                <Text style={styles.loginButtonText}>
                  {loading ? 'Entrando...' : 'Login'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.registerButton} onPress={() => router.push('/register')}>
                <Text style={styles.registerButtonText}>Create Account</Text>
              </TouchableOpacity>

              {/*
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or continue with</Text>
                <View style={styles.dividerLine} />
              </View>

               <View style={styles.socialButtons}>
                <TouchableOpacity
                  style={styles.socialButton}
                  onPress={handleSocialLogin}
                >
                  <MaterialCommunityIcons name="google-chrome" size={20} color="#4285f4" />
                  <Text style={styles.socialButtonText}>Google</Text>
                </TouchableOpacity>
              </View> */}
            </View>
          </View>
        </View>

      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#8b5cf6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  form: {
    gap: 24,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#f9fafb',
    color: '#1f2937',
  },
  buttonGroup: {
    gap: 12,
  },
  loginButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  registerButton: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  registerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  dividerText: {
    fontSize: 12,
    color: '#9ca3af',
    paddingHorizontal: 16,
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  socialButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  twitchButton: {
    backgroundColor: '#f9fafb',
  },
  twitchIcon: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: '#9146ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  twitchIconText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
  },
});

