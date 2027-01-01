import React, { useState } from 'react';
import Toast from 'react-native-toast-message';
import {
  View,
  Text,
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
import { Feather } from '@expo/vector-icons';
import { supabase } from '@/supabase/supabase';
import countryFlags from '@/utils/countryFlags';
import registerStyles from '../styles/registerStyles';

export default function RegisterScreen() {

  const router = useRouter();
  const { setUser } = useUserStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [countries, setCountries] = useState<{ countrycode: string; countryname: string }[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<{ countrycode: string; countryname: string } | null>(null);
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  // Limites baseados no Supabase Auth
  const EMAIL_MAX_LENGTH = 255;
  const PASSWORD_MAX_LENGTH = 72; // BCrypt limit usado pelo Supabase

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

  const handleConfirmPasswordChange = (text: string) => {
    if (text.length <= PASSWORD_MAX_LENGTH) {
      setConfirmPassword(text);
    } else {
      Toast.show({
        type: 'warning',
        text1: 'Password too long',
        text2: `Password must be ${PASSWORD_MAX_LENGTH} characters or less`,
        position: 'top',
      });
    }
  };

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

    // 2. Verifica se o usuário já existe na tabela users
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('id', userId)
      .single();

    // 3. Insere ou atualiza os dados do usuário na tabela public.users
    const userData = {
      id: userId, // id igual ao auth.uid()
      email: userEmail,
      tag: userTag,
      country_code: selectedCountry?.countrycode || 'US',
      level: 1,
      total_xp: 0,
      total_coins: 0,
      total_gems: 0,
      is_admin: false,
      is_active: true,
    };

    let upsertError;
    if (existingUser) {
      // Usuário já existe, apenas atualiza dados essenciais
      const { error } = await supabase
        .from('users')
        .update({
          email: userEmail,
          tag: userTag,
          country_code: selectedCountry?.countrycode || 'US',
          is_active: true, // Reativa se estava inativo
        })
        .eq('id', userId);
      upsertError = error;
    } else {
      // Usuário novo, insere todos os dados
      const { error } = await supabase
        .from('users')
        .insert([userData]);
      upsertError = error;
    }

    if (upsertError) {
      Alert.alert('Database Error', 'Could not save user profile. Please contact support.');
      console.error('Error saving user into public.users:', upsertError);
      return;
    }

    // 3. Atualiza o estado local do usuário
    setUser({
      id: userId,
      tag: userTag,
      level: 1,
      total_xp: 0,
      total_coins: 0,
      lastLoginDate: null,
      country_code: selectedCountry?.countrycode || 'US',
    });
    
    Toast.show({
      type: 'success',
      text1: 'Success!',
      text2: 'Account created successfully!',
      position: 'bottom',
    });
    setTimeout(() => {
      router.replace('/home');
    }, 2000);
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
      style={registerStyles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={registerStyles.keyboardView}
      >
        <ScrollView contentContainerStyle={registerStyles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={registerStyles.content}>
            <View style={registerStyles.header}>
              <TouchableOpacity
                style={registerStyles.backButton}
                onPress={() => router.back()}
              >
                <Feather name="arrow-left" size={24} color="white" />
              </TouchableOpacity>
            </View>

            <View style={registerStyles.logoContainer}>
              <View style={registerStyles.logo}>
                <Text style={registerStyles.logoText}>M</Text>
              </View>
              <Text style={registerStyles.title}>Create Account</Text>
              <Text style={registerStyles.subtitle}>Join the MMOTrack community</Text>
            </View>

            <View style={registerStyles.form}>
              <View style={registerStyles.inputGroup}>
                <Text style={registerStyles.label}>Email</Text>
                <TextInput
                  style={registerStyles.input}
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

              <View style={registerStyles.inputGroup}>
                <Text style={registerStyles.label}>Password</Text>
                <TextInput
                  style={registerStyles.input}
                  value={password}
                  onChangeText={handlePasswordChange}
                  placeholder="At least 6 characters"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry
                  maxLength={PASSWORD_MAX_LENGTH}
                />
              </View>

              <View style={registerStyles.inputGroup}>
                <Text style={registerStyles.label}>Confirm Password</Text>
                <TextInput
                  style={registerStyles.input}
                  value={confirmPassword}
                  onChangeText={handleConfirmPasswordChange}
                  placeholder="Re-enter your password"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry
                  maxLength={PASSWORD_MAX_LENGTH}
                />
              </View>

              <View style={registerStyles.inputGroup}>
                <Text style={registerStyles.label}>Country</Text>
                <TouchableOpacity
                  style={registerStyles.countrySelector}
                  onPress={() => setShowCountryPicker(!showCountryPicker)}
                >
                  <Text style={registerStyles.countryText}>
                    {selectedCountry ? (countryFlags[selectedCountry.countrycode] || '') + ' ' + selectedCountry.countryname : 'Select a country'}
                  </Text>
                  <Feather name="chevron-down" size={20} color="#6b7280" />
                </TouchableOpacity>

                {showCountryPicker && (
                  <View style={registerStyles.countryList}>
                    <ScrollView style={registerStyles.countryScrollView} nestedScrollEnabled>
                      {countries.map((country: { countrycode: string; countryname: string }) => (
                        <TouchableOpacity
                          key={country.countrycode}
                          style={registerStyles.countryOption}
                          onPress={() => {
                            setSelectedCountry(country);
                            setShowCountryPicker(false);
                          }}
                        >
                          <Text style={registerStyles.countryOptionText}>
                            {countryFlags[country.countrycode] || ''} {country.countryname}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              <TouchableOpacity style={registerStyles.registerButton} onPress={handleRegister}>
                <Text style={registerStyles.registerButtonText}>Create Account</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={registerStyles.loginLink}
                onPress={() => router.back()}
              >
                <Text style={registerStyles.loginLinkText}>
                  Already have an account? <Text style={registerStyles.loginLinkBold}>Sign In</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}