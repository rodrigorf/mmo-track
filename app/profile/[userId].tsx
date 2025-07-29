import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  ActivityIndicator,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { supabase } from '@/supabase/supabase';
import { getStatusColor, getLevelColor, getLevelTitle } from '../logic/gameUtils';
import Toast from 'react-native-toast-message';

export default function ProfileScreen() {
  const router = useRouter();
  const { userId } = useLocalSearchParams();
  const [profile, setProfile] = useState<any>(null);
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Função para pegar emoji da bandeira pelo código do país
  function getFlagEmoji(countryCode?: string) {
    if (!countryCode) return '';
    return countryCode
      .toUpperCase()
      .replace(/./g, char => String.fromCodePoint(127397 + char.charCodeAt(0)));
  }

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      // 1. Busca dados do usuário (sem avatar_id nem join)
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, tag, level, total_xp, total_coins, country_code')
        .eq('id', userId)
        .single();

      // 2. Busca avatar ativo do usuário
      let avatarUrl = undefined;
      if (userData) {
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
      }

      // 3. Busca MMOs do usuário
      const { data: gamesData, error: gamesError } = await supabase
        .from('user_games')
        .select('game_id, game_level, status, game:games(name)')
        .eq('user_id', userId);

      // 4. Monta profile
      if (!userError && userData) setProfile({ ...userData, avatar_url: avatarUrl });
      if (!gamesError && gamesData) setGames(gamesData);

      setLoading(false);
    };
    if (userId) fetchProfile();
  }, [userId]);

  const handleShare = async () => {
    try {
      const shareMessage = `🎮 Check out my MMOTrack profile!\n\n` +
        `🏆 Level ${profile.level} ${getLevelTitle(profile.level)}\n` +
        `⭐ ${profile.total_xp} Total XP\n` +
        `🪙 ${profile.total_coins} Gold Coins\n` +
        `🎯 ${games.length} MMOs tracked\n\n` +
        `Track your MMO progress with MMOTrack!`;

      await Share.share({
        message: shareMessage,
        title: `${profile.tag}'s MMOTrack Profile`,
      });
    } catch {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Could not share profile',
        position: 'bottom',
      });
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}> 
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={{ textAlign: 'center', marginTop: 16, color: '#8B5CF6', fontWeight: 'bold' }}>Loading profile...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center', marginTop: 40 }}>User not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#8b5cf6', '#7c3aed']}
        style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}>
            <Feather name="arrow-left" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>

          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
          >
            <Feather name="share" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <LinearGradient
            colors={['#8b5cf6', '#7c3aed']}
            style={styles.profileHeader}
          >
            {profile.avatar_url ? (
              <View style={[styles.avatar, { backgroundColor: getLevelColor(profile.level), overflow: 'hidden', width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center' }]}> 
                <Image
                  source={{ uri: profile.avatar_url }}
                  style={{ width: 96, height: 96, borderRadius: 48, resizeMode: 'cover' }}
                />
              </View>
            ) : (
              <View style={[styles.avatar, { backgroundColor: getLevelColor(profile.level) }]}> 
                <Text style={styles.avatarText}>{profile.tag.charAt(0).toUpperCase()}</Text>
              </View>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Text style={styles.userName}>
                {profile.tag} {getFlagEmoji(profile.country_code)}
              </Text>
            </View>
            <Text style={styles.userTitle}>{getLevelTitle(profile.level)}</Text>
          </LinearGradient>

          {/* Stats Grid */}
          <View style={styles.statsContainer}>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <View style={styles.statIcon}>
                  <Feather name="award" size={24} color="#8b5cf6" />
                </View>
                <Text style={styles.statNumber}>{profile.level}</Text>
                <Text style={styles.statLabel}>Level</Text>
              </View>

              <View style={styles.statCard}>
                <View style={styles.statIcon}>
                  <MaterialCommunityIcons name="star" size={24} color="#fbbf24" />
                </View>
                <Text style={styles.statNumber}>{profile.total_xp}</Text>
                <Text style={styles.statLabel}>Total XP</Text>
              </View>

              <View style={styles.statCard}>
                <View style={styles.statIcon}>
                  <MaterialCommunityIcons name="star" size={24} color="#fbbf24" />
                </View>
                <Text style={styles.statNumber}>{profile.total_coins}</Text>
                <Text style={styles.statLabel}>Gold Coins</Text>
              </View>

              <View style={styles.statCard}>
                <View style={styles.statIcon}>
                  <Feather name="target" size={24} color="#10b981" />
                </View>
                <Text style={styles.statNumber}>{games.length}</Text>
                <Text style={styles.statLabel}>MMOs</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Games Section */}
        {games.length > 0 && (
          <View style={styles.gamesSection}>
            <Text style={styles.sectionTitle}>MMOs</Text>
            <View style={styles.gamesList}>
              {games.map((game, index) => (
                <View key={index} style={styles.gameCard}>
                  <View style={styles.gameInfo}>
                    <Text style={styles.gameName}>{game.game?.name}</Text>
                    <View style={styles.gameDetails}>
                      <View style={styles.levelBadge}>
                        <MaterialCommunityIcons name="gamepad-variant" size={14} color="#8b5cf6" />
                        <Text style={styles.gameLevel}>Level {game.game_level}</Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: getStatusColor(game.status) + '20' }]}>
                        <Text style={[styles.statusText, { color: getStatusColor(game.status) }]}>
                          {game.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Share CTA */}
        <View style={styles.shareCTA}>
          <LinearGradient
            colors={['#8b5cf6', '#7c3aed']}
            style={styles.shareCard}
          >
            <Text style={styles.shareTitle}>Share Your Progress!</Text>
            <Text style={styles.shareDescription}>
              Show your friends your MMO journey and achievements
            </Text>
            <TouchableOpacity style={styles.shareActionButton} onPress={handleShare}>
              <Feather name="share" size={20} color="#8b5cf6" />
              <Text style={styles.shareActionText}>Share Profile</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </ScrollView>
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
  shareButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  profileCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
  },
  profileHeader: {
    padding: 32,
    alignItems: 'center',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  avatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  userTitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  statsContainer: {
    padding: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 16,
  },
  statIcon: {
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
  },
  gamesSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  gamesList: {
    gap: 12,
  },
  gameCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#8b5cf6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  gameInfo: {
    flex: 1,
  },
  gameName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  gameDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  gameLevel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  shareCTA: {
    marginBottom: 24,
  },
  shareCard: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  shareTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  shareDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 16,
  },
  shareActionButton: {
    backgroundColor: 'white',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  shareActionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8b5cf6',
  },
});

