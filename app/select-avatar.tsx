import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Modal,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { FontAwesome5 } from '@expo/vector-icons';
import { supabase } from '@/supabase/supabase';
import { useUserStore } from '@/store/userStore';
import selectAvatarStyles from '../styles/selectAvatarStyles';
import styles from '../styles/homeStyles';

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
      <View style={selectAvatarStyles.container}>
        <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={selectAvatarStyles.header}>
          <View style={selectAvatarStyles.headerContent}>
            <TouchableOpacity style={selectAvatarStyles.backButton} onPress={() => router.back()}>
              <Feather name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <Text style={selectAvatarStyles.headerTitle}>Select Avatar</Text>
          </View>
        </LinearGradient>
        <View style={selectAvatarStyles.loadingContainer}>
          <Text style={selectAvatarStyles.loadingText}>Loading avatars...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={selectAvatarStyles.container}>
      {/* Header */}
      <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={selectAvatarStyles.header}>
        <View style={selectAvatarStyles.headerContent}>
          <TouchableOpacity style={selectAvatarStyles.backButton} onPress={() => router.back()}>
            <Feather name="arrow-left" size={24} color="white" />
          </TouchableOpacity>
          <Text style={selectAvatarStyles.headerTitle}>Select Avatar</Text>
          <TouchableOpacity 
            style={selectAvatarStyles.refreshButton} 
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <Feather name="refresh-cw" size={20} color={refreshing ? "#9ca3af" : "white"} />
          </TouchableOpacity>
        </View>
        
        {/* Coins Display */}
        <View style={styles.coinsContainer}>            
          <Text style={styles.coinsText}>🪙 {user?.total_coins || 0}</Text>
          <Text style={styles.coinsLabel}>Gold Coins</Text>
        </View>
      </LinearGradient>

      <ScrollView style={selectAvatarStyles.content} showsVerticalScrollIndicator={false}>
        {/* Free Avatars Section */}
        {avatars.filter(avatar => !avatar.is_premium).length > 0 && (
          <View style={selectAvatarStyles.section}>
            <Text style={selectAvatarStyles.sectionTitle}>Free Avatars</Text>
            <View style={selectAvatarStyles.avatarsGrid}>
              {avatars.filter(avatar => !avatar.is_premium).map((avatar) => (
                <TouchableOpacity
                  key={avatar.id}
                  style={[
                    selectAvatarStyles.avatarCard,
                    isCurrentAvatar(avatar) && selectAvatarStyles.avatarCardSelected
                  ]}
                  onPress={() => handleAvatarSelect(avatar)}
                >
                  <Image source={{ uri: avatar.url }} style={selectAvatarStyles.avatarImage} />
                  {isCurrentAvatar(avatar) && (
                    <View style={selectAvatarStyles.selectedBadge}>
                      <Feather name="check" size={16} color="white" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Premium Avatars Section */}
        {avatars.filter(avatar => avatar.is_premium).length > 0 && (
          <View style={selectAvatarStyles.section}>
            <View style={selectAvatarStyles.premiumHeader}>
              <MaterialCommunityIcons name="crown" size={20} color="#fbbf24" />
              <Text style={selectAvatarStyles.sectionTitle}>Premium Avatars</Text>
            </View>
            <View style={selectAvatarStyles.avatarsGrid}>
              {avatars.filter(avatar => avatar.is_premium).map((avatar) => (
                <TouchableOpacity
                  key={avatar.id}
                  style={[
                    selectAvatarStyles.avatarCard,
                    selectAvatarStyles.premiumAvatarCard,
                    isCurrentAvatar(avatar) && selectAvatarStyles.avatarCardSelected,
                    !isAvatarOwned(avatar) && selectAvatarStyles.avatarCardLocked
                  ]}
                  onPress={() => handleAvatarSelect(avatar)}
                >
                  <Image 
                    source={{ uri: avatar.url }} 
                    style={[
                      selectAvatarStyles.avatarImage,
                      !isAvatarOwned(avatar) && selectAvatarStyles.avatarImageLocked
                    ]} 
                  />

                  {/* Lock Overlay */}
                  {!isAvatarOwned(avatar) && (
                    <View style={selectAvatarStyles.lockOverlay}>
                      <Feather name="lock" size={20} color="white" />
                    </View>
                  )}

                  {/* Price Badge - Coloque DEPOIS do lockOverlay para ficar por cima */}
                  <View style={selectAvatarStyles.priceBadge}>
                    <FontAwesome5 name="coins" size={12} color="#fbbf24" />
                    <Text style={selectAvatarStyles.priceText}>{avatar.coin_price}</Text>
                  </View>

                  {/* Selected Badge */}
                  {isCurrentAvatar(avatar) && (
                    <View style={selectAvatarStyles.selectedBadge}>
                      <Feather name="check" size={16} color="white" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Empty State */}
        {avatars.length === 0 && !loading && (
          <View style={selectAvatarStyles.emptyState}>
            <Text style={selectAvatarStyles.emptyTitle}>No Avatars Available</Text>
            <Text style={selectAvatarStyles.emptyDescription}>
              No avatars found in the database. Please contact support or try refreshing.
            </Text>
            <TouchableOpacity style={selectAvatarStyles.retryButton} onPress={handleRefresh}>
              <Feather name="refresh-cw" size={16} color="#8b5cf6" />
              <Text style={selectAvatarStyles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={selectAvatarStyles.bottomSpacing} />
      </ScrollView>

      {/* Confirmation Modal */}
      <Modal
        visible={showConfirmModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <View style={selectAvatarStyles.modalOverlay}>
          <View style={selectAvatarStyles.modalContent}>
            <Text style={selectAvatarStyles.modalTitle}>Confirm Avatar Selection</Text>
            
            {selectedAvatar && (
              <View style={selectAvatarStyles.modalAvatarPreview}>
                <Image source={{ uri: selectedAvatar.url }} style={selectAvatarStyles.modalAvatarImage} />
                
                {selectedAvatar.is_premium && (
                  <View style={selectAvatarStyles.modalPriceInfo}>
                    <FontAwesome5 name="coins" size={16} color="#fbbf24" />
                    <Text style={selectAvatarStyles.modalPriceText}>
                      Cost: {selectedAvatar.coin_price} coins
                    </Text>
                  </View>
                )}
              </View>
            )}

            <Text style={selectAvatarStyles.modalDescription}>
              {selectedAvatar?.is_premium 
                ? `This will cost ${selectedAvatar.coin_price} coins and set this as your new avatar.`
                : 'This will set this as your new avatar.'}
            </Text>

            <View style={selectAvatarStyles.modalActions}>
              <TouchableOpacity
                style={selectAvatarStyles.confirmButton}
                onPress={handleConfirmSelection}
                disabled={purchasing}
              >
                <Text style={selectAvatarStyles.confirmButtonText}>
                  {purchasing ? 'Processing...' : 'Confirm'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={selectAvatarStyles.cancelButton}
                onPress={() => setShowConfirmModal(false)}
                disabled={purchasing}
              >
                <Text style={selectAvatarStyles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}