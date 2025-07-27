import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Modal,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowLeft, Crown, Coins, Check, Lock, RefreshCw } from 'lucide-react-native';
import { supabase } from '@/supabase/supabase';
import { useUserStore } from '@/store/userStore';

interface Avatar {
  id: string;
  url: string;
  is_premium: boolean;
  coin_price: number;
}

export default function SelectAvatarScreen() {
  const router = useRouter();
  const { user, setUser } = useUserStore();
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAvatar, setSelectedAvatar] = useState<Avatar | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);


  useEffect(() => {
    if (user?.id) {
      loadAvatars();
    }
  }, []);

  const loadAvatars = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('avatars')
        .select('id, url, is_premium, coin_price')
        .order('coin_price', { ascending: true });

      if (error) {
        console.error('Error loading avatars:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load avatars. Please try again.',
          position: 'bottom',
        });
        setAvatars([]);
      } else {
        setAvatars(data);
      }
    } catch (error) {
      console.error('Erro de conexão:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Connection failed. Please check your internet.',
        position: 'bottom',
      });
      setAvatars([]);
    }
    setLoading(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAvatars();
    setRefreshing(false);
  };

  const handleAvatarSelect = (avatar: Avatar) => {
    if (avatar.is_premium && user.total_coins < avatar.coin_price) {
      Alert.alert(
        'Insufficient Coins',
        `You need ${avatar.coin_price} coins to unlock this avatar. You currently have ${user.total_coins} coins.`,
        [{ text: 'OK' }]
      );
      return;
    }

    setSelectedAvatar(avatar);
    setShowConfirmModal(true);
  };

  const handleConfirmSelection = async () => {
    if (!selectedAvatar) return;

    if (!user?.id) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'User not found. Please login again.',
        position: 'bottom',
      });
      return;
    }
    setPurchasing(true);

    try {
      let newCoinBalance = user.total_coins;

      // Se é premium e o usuário não possui, deduz as moedas
      if (selectedAvatar.is_premium && user.total_coins >= selectedAvatar.coin_price) {
        newCoinBalance = user.total_coins - selectedAvatar.coin_price;
      } else if (selectedAvatar.is_premium) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Insufficient coins for this avatar.',
          position: 'bottom',
        });
        setPurchasing(false);
        return;
      }

      // Atualiza o usuário no Supabase
      const { error } = await supabase
        .from('users')
        .update({
          avatar_id: selectedAvatar.id,
          total_coins: newCoinBalance,
        })
        .eq('id', user.id);

      if (error) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to update avatar. Please try again.',
          position: 'bottom',
        });
        console.error('Erro ao atualizar avatar:', error);
        setPurchasing(false);
        return;
      }

      // Atualiza o estado local
      setUser({
        ...user,
        avatar_id: selectedAvatar.id,
        avatar_url: selectedAvatar.url,
        total_coins: newCoinBalance,
      });

      setShowConfirmModal(false);
      setPurchasing(false);

      if (selectedAvatar.is_premium) {
        Toast.show({
          type: 'success',
          text1: 'Success!',
          text2: `Avatar purchased and equipped! You spent ${selectedAvatar.coin_price} coins.`,
          position: 'bottom',
        });
      } else {
        Toast.show({
          type: 'success',
          text1: 'Success!',
          text2: 'Avatar equipped successfully!',
          position: 'bottom',
        });
      }
      setTimeout(() => {
        router.back();
      }, 3000);

    } catch (error) {
      console.error('Unexpected error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Something went wrong. Please try again.',
        position: 'bottom',
      });
      setPurchasing(false);
    }
  };

  const isAvatarOwned = (avatar: Avatar) => {
    return !avatar.is_premium || (user?.total_coins || 0) >= avatar.coin_price;
  };

  const isCurrentAvatar = (avatar: Avatar) => {
    return user?.avatar_id === avatar.id;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={styles.header}>
          <View style={styles.headerContent}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Select Avatar</Text>
          </View>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading avatars...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Select Avatar</Text>
          <TouchableOpacity 
            style={styles.refreshButton} 
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={20} color={refreshing ? "#9ca3af" : "white"} />
          </TouchableOpacity>
        </View>
        
        {/* Coins Display */}
        <View style={styles.coinsDisplay}>
          <Coins size={20} color="#fbbf24" />
          <Text style={styles.coinsText}>{user.total_coins} Coins</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Free Avatars Section */}
        {avatars.filter(avatar => !avatar.is_premium).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Free Avatars</Text>
            <View style={styles.avatarsGrid}>
              {avatars.filter(avatar => !avatar.is_premium).map((avatar) => (
                <TouchableOpacity
                  key={avatar.id}
                  style={[
                    styles.avatarCard,
                    isCurrentAvatar(avatar) && styles.avatarCardSelected
                  ]}
                  onPress={() => handleAvatarSelect(avatar)}
                >
                  <Image source={{ uri: avatar.url }} style={styles.avatarImage} />
                  {isCurrentAvatar(avatar) && (
                    <View style={styles.selectedBadge}>
                      <Check size={16} color="white" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Premium Avatars Section */}
        {avatars.filter(avatar => avatar.is_premium).length > 0 && (
          <View style={styles.section}>
            <View style={styles.premiumHeader}>
              <Crown size={20} color="#fbbf24" />
              <Text style={styles.sectionTitle}>Premium Avatars</Text>
            </View>
            <View style={styles.avatarsGrid}>
              {avatars.filter(avatar => avatar.is_premium).map((avatar) => (
                <TouchableOpacity
                  key={avatar.id}
                  style={[
                    styles.avatarCard,
                    styles.premiumAvatarCard,
                    isCurrentAvatar(avatar) && styles.avatarCardSelected,
                    !isAvatarOwned(avatar) && styles.avatarCardLocked
                  ]}
                  onPress={() => handleAvatarSelect(avatar)}
                >
                  <Image 
                    source={{ uri: avatar.url }} 
                    style={[
                      styles.avatarImage,
                      !isAvatarOwned(avatar) && styles.avatarImageLocked
                    ]} 
                  />

                  {/* Lock Overlay */}
                  {!isAvatarOwned(avatar) && (
                    <View style={styles.lockOverlay}>
                      <Lock size={20} color="white" />
                    </View>
                  )}

                  {/* Price Badge - Coloque DEPOIS do lockOverlay para ficar por cima */}
                  <View style={styles.priceBadge}>
                    <Coins size={12} color="#fbbf24" />
                    <Text style={styles.priceText}>{avatar.coin_price}</Text>
                  </View>

                  {/* Selected Badge */}
                  {isCurrentAvatar(avatar) && (
                    <View style={styles.selectedBadge}>
                      <Check size={16} color="white" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Empty State */}
        {avatars.length === 0 && !loading && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No Avatars Available</Text>
            <Text style={styles.emptyDescription}>
              No avatars found in the database. Please contact support or try refreshing.
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
              <RefreshCw size={16} color="#8b5cf6" />
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Confirmation Modal */}
      <Modal
        visible={showConfirmModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Confirm Avatar Selection</Text>
            
            {selectedAvatar && (
              <View style={styles.modalAvatarPreview}>
                <Image source={{ uri: selectedAvatar.url }} style={styles.modalAvatarImage} />
                
                {selectedAvatar.is_premium && (
                  <View style={styles.modalPriceInfo}>
                    <Coins size={16} color="#fbbf24" />
                    <Text style={styles.modalPriceText}>
                      Cost: {selectedAvatar.coin_price} coins
                    </Text>
                  </View>
                )}
              </View>
            )}

            <Text style={styles.modalDescription}>
              {selectedAvatar?.is_premium 
                ? `This will cost ${selectedAvatar.coin_price} coins and set this as your new avatar.`
                : 'This will set this as your new avatar.'}
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleConfirmSelection}
                disabled={purchasing}
              >
                <Text style={styles.confirmButtonText}>
                  {purchasing ? 'Processing...' : 'Confirm'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowConfirmModal(false)}
                disabled={purchasing}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  refreshButton: {
    padding: 8,
  },
  coinsDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: 'center',
  },
  coinsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 8,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  premiumHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  avatarsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'space-between',
  },
  avatarCard: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 16,
    backgroundColor: 'white',
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
  },
  premiumAvatarCard: {
    borderWidth: 2,
    borderColor: '#fbbf24',
  },
  avatarCardSelected: {
    borderWidth: 3,
    borderColor: '#8b5cf6',
  },
  avatarCardLocked: {
    opacity: 0.7,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  avatarImageLocked: {
    opacity: 0.5,
  },
  priceBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  priceText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomSpacing: {
    height: 32,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalAvatarPreview: {
    alignItems: 'center',
    marginBottom: 16,
  },
  modalAvatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },
  modalPriceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  modalPriceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  modalDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  modalActions: {
    width: '100%',
    gap: 12,
  },
  confirmButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  confirmButtonText: {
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
    color: '#6b7280',
  },
  // Empty State Styles
  emptyState: {
    alignItems: 'center',
    padding: 48,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#8b5cf6',
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8b5cf6',
  },
});