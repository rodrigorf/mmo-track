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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { supabase } from '@/supabase/supabase';
import { useUserStore } from '@/store/userStore';
import { getLevelColor, getLevelTitle } from './logic/gameUtils';
import styles from '../styles/editProfileStyles';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, setUser } = useUserStore();
  const [username, setUsername] = useState(user.tag);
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

    // Update in Supabase
    const { error } = await supabase
      .from('users')
      .update({ tag: username.trim() })
      .eq('id', user.id);

    if (error) {
      setIsLoading(false);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Unable to update username. Please try again.',
        position: 'bottom',
      });
      console.error('Error updating profile:', error);
      return;
    }

    setUser({
      ...user,
      tag: username.trim(),
    });

    setIsLoading(false);
    Toast.show({
      type: 'success',
      text1: 'Success!',
      text2: 'Profile updated successfully!',
      position: 'bottom',
    });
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
                {user.avatar_url ? (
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

              <View style={styles.previewSection}>
                <Text style={styles.previewLabel}>Preview:</Text>
                <View style={styles.previewCard}>
                  {user.avatar_url ? (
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
    </LinearGradient>
  );
}