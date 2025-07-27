import React, { useState } from 'react';
import Toast from 'react-native-toast-message';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useUserStore } from '@/store/userStore';
import { ArrowLeft, ChevronDown } from 'lucide-react-native';
import { supabase } from '@/supabase/supabase';
import countryFlags from '@/utils/countryFlags';

export default function RegisterScreen() {

  const router = useRouter();
  const { setUser } = useUserStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [countries, setCountries] = useState<{ countrycode: string; countryname: string }[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<{ countrycode: string; countryname: string } | null>(null);
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long.');
      return;
    }

    // 1. Tenta criar o usuário no Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      // Supabase Auth já trata email duplicado aqui (ex: "User already registered")
      Alert.alert('Registration Error', authError.message);
      return;
    }

    // Verifica se o usuário foi realmente criado no auth
    if (!authData.user) {
      Alert.alert('Registration Error', 'User could not be created. Please try again.');
      return;
    }

    const userId = authData.user.id;
    const userEmail = authData.user.email;
    const userTag = userEmail ? userEmail.split('@')[0] : '';

    if (!userId) {
      Alert.alert('Registration Error', 'Could not get user ID from auth service.');
      return;
    }

    // 2. Insere os dados do usuário na tabela public.users
    const { error: insertError } = await supabase
      .from('users')
      .insert([
        {
          auth_id: userId,
          email: userEmail,
          tag: userTag,
          country_code: selectedCountry?.countrycode || 'US', // Default to US if no country selected
          level: 1,
          total_xp: 0,
          total_coins: 0,
          total_gems: 0,
          is_admin: false,
          is_active: true,
        },
      ]);

    if (insertError) {
      // Se houver um erro na inserção na tabela 'users',
      // é um cenário mais complexo, pois o usuário já foi criado no auth.
      // Idealmente, você deveria deletar o usuário do auth aqui ou ter um webhook.
      // Por simplicidade, vamos apenas alertar o erro.
      Alert.alert('Database Error', 'Could not save user profile. Please contact support.');
      console.error('Error inserting user into public.users:', insertError);
      return;
    }

    // 3. Atualiza o estado local do usuário
    setUser({
      tag: userTag,
      level: 1,
      total_xp: 0,
      total_coins: 0,
      lastLoginDate: null,
    });
    
    Toast.show({
      type: 'success',
      text1: 'Success!',
      text2: 'Account created successfully!',
      position: 'bottom',
    });
    setTimeout(() => {
      router.replace('/');
    }, 3000);
  };

  React.useEffect(() => {
    const fetchCountries = async () => {
      const { data, error } = await supabase
        .from('countries')
        .select('countrycode, countryname')
        .order('countryname', { ascending: true });
      if (!error && data && data.length > 0) {
        setCountries(data);
        setSelectedCountry(data[0]);
      }
    };
    fetchCountries();
  }, []);

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
              >
                <ArrowLeft size={24} color="white" />
              </TouchableOpacity>
            </View>

            <View style={styles.logoContainer}>
              <View style={styles.logo}>
                <Text style={styles.logoText}>M</Text>
              </View>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Join the MMOTrack community</Text>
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
                  placeholder="At least 6 characters"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Confirm Password</Text>
                <TextInput
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Re-enter your password"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Country</Text>
                <TouchableOpacity
                  style={styles.countrySelector}
                  onPress={() => setShowCountryPicker(!showCountryPicker)}
                >
                  <Text style={styles.countryText}>
                    {selectedCountry ? (countryFlags[selectedCountry.countrycode] || '') + ' ' + selectedCountry.countryname : 'Select a country'}
                  </Text>
                  <ChevronDown size={20} color="#6b7280" />
                </TouchableOpacity>

                {showCountryPicker && (
                  <View style={styles.countryList}>
                    <ScrollView style={styles.countryScrollView} nestedScrollEnabled>
                      {countries.map((country: { countrycode: string; countryname: string }) => (
                        <TouchableOpacity
                          key={country.countrycode}
                          style={styles.countryOption}
                          onPress={() => {
                            setSelectedCountry(country);
                            setShowCountryPicker(false);
                          }}
                        >
                          <Text style={styles.countryOptionText}>
                            {countryFlags[country.countrycode] || ''} {country.countryname}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
                <Text style={styles.registerButtonText}>Create Account</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.loginLink}
                onPress={() => router.back()}
              >
                <Text style={styles.loginLinkText}>
                  Already have an account? <Text style={styles.loginLinkBold}>Sign In</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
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
  },
  scrollContent: {
    flexGrow: 1,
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
  header: {
    marginBottom: 16,
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: 8,
    marginLeft: -8,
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
  countrySelector: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#f9fafb',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countryText: {
    fontSize: 16,
    color: '#1f2937',
  },
  countryList: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    backgroundColor: 'white',
    marginTop: 4,
    maxHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  countryScrollView: {
    maxHeight: 180,
  },
  countryOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  countryOptionText: {
    fontSize: 16,
    color: '#1f2937',
  },
  registerButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  registerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  loginLink: {
    alignItems: 'center',
  },
  loginLinkText: {
    fontSize: 14,
    color: '#6b7280',
  },
  loginLinkBold: {
    fontWeight: '600',
    color: '#8b5cf6',
  },
});