import React, { useState } from 'react';
import Toast from 'react-native-toast-message';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Modal,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { supabase } from '@/supabase/supabase';
import { useUserStore } from '@/store/userStore';
import { getLevelColor, getLevelTitle } from './logic/gameUtils';
import { countries, getCountryByCode, type Country } from '@/utils/countries';
import styles from '../styles/editProfileStyles';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, setUser } = useUserStore();
  const [username, setUsername] = useState(user?.tag || '');
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(
    getCountryByCode(user?.country_code || null)
  );
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSaveProfile = async () => {
    if (!username.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Username cannot be empty.',
        position: 'bottom',
      });
      return;
    }

    if (username.trim().length < 3) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Username must be at least 3 characters.',
        position: 'bottom',
      });
      return;
    }

    if (username.trim().length > 15) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Username cannot be more than 15 characters.',
        position: 'bottom',
      });
      return;
    }

    if (!user?.id) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'User not found. Please log in again.',
        position: 'bottom',
      });
      return;
    }

    setIsLoading(true);

    try {
      console.log('Updating profile:', { 
        userId: user.id,
        username: username.trim(), 
        country: selectedCountry?.code 
      });

      // Update in Supabase
      const { error } = await supabase
        .from('users')
        .update({ 
          tag: username.trim(),
          country_code: selectedCountry?.code || null
        })
        .eq('id', user.id);

      console.log('Update result:', { error });
      
      if (error) {
        setIsLoading(false);
        console.error('Supabase error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: `Unable to update profile: ${error.message}`,
          position: 'bottom',
        });
        return;
      }

      setUser({
        ...user,
        tag: username.trim(),
        country_code: selectedCountry?.code || undefined,
      });

      setIsLoading(false);
      Toast.show({
        type: 'success',
        text1: 'Success!',
        text2: 'Profile updated successfully!',
        position: 'bottom',
      });
    } catch (catchError) {
      setIsLoading(false);
      console.error('Unexpected error:', catchError);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An unexpected error occurred. Please try again.',
        position: 'bottom',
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
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
              >
                <Feather name="arrow-left" size={24} color="white" />
              </TouchableOpacity>
            </View>

            <View style={styles.profileContainer}>
              {/* Current Avatar Display */}
              <TouchableOpacity 
                style={styles.avatarContainer}
                onPress={() => router.push('/select-avatar')}
                activeOpacity={0.8}
              >
                {user?.avatar_url ? (
                  <Image 
                    source={{ uri: user.avatar_url }} 
                    style={styles.avatarPreview}
                    onError={() => {
                      console.log('Failed to load avatar image');
                    }}
                  />
                ) : (
                  <View style={[styles.avatarPreview, { backgroundColor: getLevelColor(user?.level || 1) }]}>
                    <Text style={styles.avatarPreviewText}>
                      {username ? username.charAt(0).toUpperCase() : (user?.tag ? user.tag.charAt(0).toUpperCase() : 'U')}
                    </Text>
                  </View>
                )}
                <View style={styles.cameraButton}>
                  <Feather name="image" size={16} color="white" />
                </View>
                <View style={styles.avatarHint}>
                  <Text style={styles.avatarHintText}>Tap to change</Text>
                </View>
              </TouchableOpacity>
              
              <Text style={styles.currentLevel}>Level {user?.level || 1}</Text>
              <Text style={styles.currentTitle}>{getLevelTitle(user?.level || 1)}</Text>
            </View>

            <View style={styles.form}>
              <Text style={styles.title}>Edit Profile</Text>
              <Text style={styles.subtitle}>Customize your player tag</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Username / Player Tag</Text>
                <View style={styles.inputContainer}>
                  <Feather name="user" size={15} color="#8b5cf6" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={username}
                    onChangeText={text => setUsername(text.slice(0, 15))}
                    placeholder="Enter your username"
                    placeholderTextColor="#9ca3af"
                    maxLength={15}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
                <Text style={styles.helperText}>
                  {username.length}/15 characters • Minimum 3 characters
                </Text>
              </View>

              {/* Country Selection */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Country</Text>
                <TouchableOpacity 
                  style={styles.countrySelector}
                  onPress={() => {
                    console.log('Opening country modal, countries available:', countries.length);
                    setShowCountryModal(true);
                  }}
                >
                  <Feather name="globe" size={15} color="#8b5cf6" style={styles.inputIcon} />
                  <View style={styles.countrySelectorContent}>
                    {selectedCountry ? (
                      <>
                        <Text style={styles.countryFlag}>{selectedCountry.flag}</Text>
                        <Text style={styles.countryName}>{selectedCountry.name}</Text>
                      </>
                    ) : (
                      <Text style={styles.countryPlaceholder}>Select your country</Text>
                    )}
                  </View>
                  <Feather name="chevron-down" size={20} color="#9ca3af" />
                </TouchableOpacity>
                <Text style={styles.helperText}>
                  This will be displayed on your profile
                </Text>
              </View>

              <View style={styles.previewSection}>
                <Text style={styles.previewLabel}>Preview:</Text>
                <View style={styles.previewCard}>
                  {user?.avatar_url ? (
                    <Image 
                      source={{ uri: user.avatar_url }} 
                      style={styles.previewAvatar}
                      onError={() => console.log('Failed to load avatar preview')}
                    />
                  ) : (
                    <View style={[styles.previewAvatar, { backgroundColor: getLevelColor(user?.level || 1) }]}>
                      <Text style={styles.previewAvatarText}>
                        {(username && username.length > 0)
                          ? username.charAt(0).toUpperCase()
                          : (user?.tag ? user.tag.charAt(0).toUpperCase() : 'U')}
                      </Text>
                    </View>
                  )}
                  <View style={styles.previewInfo}>
                    <Text style={styles.previewName}>
                      {username.trim() || 'Username'}
                    </Text>
                    <Text style={styles.previewTitle}>
                      Level {user?.level || 1} • {getLevelTitle(user?.level || 1)}
                    </Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity 
                style={[styles.saveButton, isLoading && styles.saveButtonDisabled]} 
                onPress={handleSaveProfile}
                disabled={isLoading}
              >
                <Feather name="save" size={20} color="white" />
                <Text style={styles.saveButtonText}>
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => router.back()}
              >
                <Text style={styles.cancelButtonText}>Back</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Country Selection Modal */}
      <Modal
        visible={showCountryModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCountryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Country</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowCountryModal(false)}
              >
                <Feather name="x" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={countries}
              keyExtractor={(item) => item.code}
              showsVerticalScrollIndicator={false}
              style={styles.countryList}
              ListEmptyComponent={
                <View style={{ padding: 20, alignItems: 'center' }}>
                  <Text style={{ color: '#6b7280' }}>No countries found</Text>
                  <Text style={{ color: '#6b7280', fontSize: 12 }}>
                    Countries array length: {countries.length}
                  </Text>
                </View>
              }
              renderItem={({ item }) => {
                return (
                  <TouchableOpacity
                    style={[
                      styles.countryItem,
                      selectedCountry?.code === item.code && styles.countryItemSelected
                    ]}
                    onPress={() => {
                      console.log('Selected country:', item.name);
                      setSelectedCountry(item);
                      setShowCountryModal(false);
                    }}
                  >
                    <Text style={styles.countryFlag}>{item.flag}</Text>
                    <Text style={styles.countryName}>{item.name}</Text>
                    {selectedCountry?.code === item.code && (
                      <Feather name="check" size={20} color="#8b5cf6" />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
            
            {selectedCountry && (
              <TouchableOpacity
                style={styles.clearCountryButton}
                onPress={() => {
                  setSelectedCountry(null);
                  setShowCountryModal(false);
                }}
              >
                <Feather name="x" size={16} color="#ef4444" />
                <Text style={styles.clearCountryText}>Clear Selection</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}