import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useFocusEffect } from 'expo-router';
import { useUserStore } from '@/store/userStore';
import { Chrome, Twitter } from 'lucide-react-native';

export default function LoginScreen() {
  const router = useRouter();
  const { setUser, user } = useUserStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showSplash, setShowSplash] = useState(true);

  // Check if user is already logged in and show splash
  useFocusEffect(
    React.useCallback(() => {
      if (user.name && user.name !== 'User') {
        // User is already logged in, go to tabs
        router.replace('/(tabs)');
      } else {
        // Show splash screen first
        setTimeout(() => {
          setShowSplash(false);
        }, 2500);
      }
    }, [user.name])
  );

  // Show splash screen
  if (showSplash) {
    const SplashScreen = require('@/components/SplashScreen').default;
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  const handleLogin = () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    const userName = email.split('@')[0];
    setUser({
      name: userName,
      level: 1,
      xp: 0,
      coins: 0,
      lastLoginDate: null,
    });

    router.replace('/(tabs)');
  };

  const handleSocialLogin = (provider: string) => {
    // Simulate social login
    setUser({
      name: `${provider}User`,
      level: 1,
      xp: 0,
      coins: 0,
      lastLoginDate: null,
    });
    Alert.alert('Success!', `Logged in with ${provider}!`, [
      { text: 'OK', onPress: () => router.replace('/(tabs)') }
    ]);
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
            <TouchableOpacity
              style={styles.editProfileHint}
              onPress={() => router.push('/edit-profile')}
            >
              <Text style={styles.editProfileText}>Customize your profile</Text>
            </TouchableOpacity>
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
              <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
                <Text style={styles.loginButtonText}>Login</Text>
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
                  <Chrome size={20} color="#4285f4" />
                  <Text style={styles.socialButtonText}>Google</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.socialButton}
                  onPress={() => handleSocialLogin('Twitter')}
                >
                  <Twitter size={20} color="#1da1f2" />
                  <Text style={styles.socialButtonText}>Twitter</Text>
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

              <TouchableOpacity
                style={styles.registerButton}
                onPress={() => router.push('/register')}
              >
                <Text style={styles.registerButtonText}>Register</Text>
              </TouchableOpacity>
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
  editProfileHint: {
    marginTop: 8,
    marginBottom: 8,
  },
  editProfileText: {
    fontSize: 12,
    color: '#8b5cf6',
    textDecorationLine: 'underline',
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