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
  ScrollView,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/userStore';
import { ArrowLeft, User, Save, Camera, Image as ImageIcon } from 'lucide-react-native';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, setUser } = useUserStore();
  const [username, setUsername] = useState(user.tag);
  const [isLoading, setIsLoading] = useState(false);

  const getLevelColor = (level: number) => {
    if (level >= 15) return '#fbbf24'; // Gold
    if (level >= 12) return '#a855f7'; // Purple
    if (level >= 9) return '#3b82f6'; // Blue
    if (level >= 6) return '#10b981'; // Green
    if (level >= 3) return '#f59e0b'; // Orange
    return '#6b7280'; // Gray
  };

  const getLevelTitle = (level: number) => {
    if (level >= 15) return 'MMO Legend';
    if (level >= 12) return 'World Master';
    if (level >= 9) return 'Epic Veteran';
    if (level >= 6) return 'Experienced Adventurer';
    if (level >= 3) return 'Explorer';
    return 'Novice';
  };

  const handleSaveProfile = async () => {
    if (!username.trim()) {
      Alert.alert('Erro', 'O nome de usuário não pode estar vazio.');
      return;
    }

    if (username.trim().length < 3) {
      Alert.alert('Erro', 'O nome de usuário deve ter pelo menos 3 caracteres.');
      return;
    }

    if (username.trim().length > 20) {
      Alert.alert('Erro', 'O nome de usuário não pode ter mais de 20 caracteres.');
      return;
    }

    if (!user?.id) {
      Alert.alert('Erro', 'Usuário não encontrado. Faça login novamente.');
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
      Alert.alert('Erro', 'Não foi possível atualizar o nome de usuário. Tente novamente.');
      console.error('Erro ao atualizar perfil:', error);
      return;
    }

    setUser({
      ...user,
      tag: username.trim(),
    });

    setIsLoading(false);
    Alert.alert('Sucesso!', 'Perfil atualizado com sucesso!', [
      { text: 'OK', onPress: () => router.back() }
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
                      console.log('Falha ao carregar imagem do avatar');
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
                  <ImageIcon size={16} color="white" />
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
                  <User size={20} color="#8b5cf6" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={username}
                    onChangeText={setUsername}
                    placeholder="Enter your username"
                    placeholderTextColor="#9ca3af"
                    maxLength={20}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
                <Text style={styles.helperText}>
                  {username.length}/20 characters • Minimum 3 characters
                </Text>
              </View>

              <View style={styles.previewSection}>
                <Text style={styles.previewLabel}>Preview:</Text>
                <View style={styles.previewCard}>
                  {user.avatar_url ? (
                    <Image 
                      source={{ uri: user.avatar_url }} 
                      style={styles.previewAvatar}
                      onError={() => console.log('Erro no preview do avatar')}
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
                <Save size={20} color="white" />
                <Text style={styles.saveButtonText}>
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => router.back()}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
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
  profileContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
    alignItems: 'center',
  },
  avatarPreview: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#8b5cf6',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  avatarHint: {
    position: 'absolute',
    bottom: -24,
    backgroundColor: 'rgba(139, 92, 246, 0.9)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  avatarHintText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
  },
  avatarPreviewText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
  },
  currentLevel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8b5cf6',
    marginBottom: 4,
    marginTop: 8,
  },
  currentTitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  form: {
    gap: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: -16,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    backgroundColor: '#f9fafb',
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#1f2937',
  },
  helperText: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  previewSection: {
    gap: 12,
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  previewAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  previewAvatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  previewInfo: {
    flex: 1,
  },
  previewName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  previewTitle: {
    fontSize: 12,
    color: '#6b7280',
  },
  saveButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
});