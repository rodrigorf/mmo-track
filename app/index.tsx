import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import Toast from 'react-native-toast-message';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Button,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useUserStore } from '@/store/userStore';
import { supabase } from '@/supabase/supabase';
import * as Sentry from '@sentry/react-native';

export default function LoginScreen() {
  const router = useRouter();
  const { setUser } = useUserStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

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
        position: 'bottom',
      });
      return;
    }

    // Busca dados do usuário (sem join avatars)
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('auth_id', data.user.id)
      .single();

    if (userError || !userData) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'User not found in users table.',
        position: 'bottom',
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

    router.replace('/(tabs)');
  };

  const handleSocialLogin = (provider: string) => {
    // Simulate social login
    setUser({
      tag: `${provider}User`,
      level: 1,
      total_xp: 0,
      total_coins: 0,
      lastLoginDate: null,
    });
    Toast.show({
      type: 'success',
      text1: 'Success!',
      text2: `Logged in with ${provider}!`,
      position: 'bottom',
    });
    setTimeout(() => {
      router.replace('/(tabs)');
    }, 3000);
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
                onChangeText={setEmail}
                placeholder="your@email.com"
                placeholderTextColor="#9ca3af"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#9ca3af"
                secureTextEntry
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

              <TouchableOpacity style={styles.registerButton} onPress={() => router.push('register')}>
                <Text style={styles.registerButtonText}>Create Account</Text>
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or continue with</Text>
                <View style={styles.dividerLine} />
              </View>

              <View style={styles.socialButtons}>
                <TouchableOpacity
                  style={styles.socialButton}
                  onPress={() => handleSocialLogin('Google')}
                >
                  <MaterialCommunityIcons name="google-chrome" size={20} color="#4285f4" />
                  <Text style={styles.socialButtonText}>Google</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.socialButton}
                  onPress={() => handleSocialLogin('Discord')}
                >
                  {/* Discord SVG icon */}
                  <View style={{ width: 20, height: 20, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#5865F2' }}>D</Text>
                  </View>
                  <Text style={styles.socialButtonText}>Discord</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.socialButton, styles.twitchButton]}
                  onPress={() => handleSocialLogin('Twitch')}
                >
                  <View style={styles.twitchIcon}>
                    <Text style={styles.twitchIconText}>T</Text>
                  </View>
                  <Text style={styles.socialButtonText}>Twitch</Text>
                </TouchableOpacity>
              </View>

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

