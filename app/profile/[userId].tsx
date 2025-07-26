import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Share2, Trophy, Star, Target, Coins, Gamepad2 } from 'lucide-react-native';
import { useUserStore } from '@/store/userStore';
import { useGameStore } from '@/store/gameStore';
import { supabase } from '@/lib/supabase';

export default function ProfileScreen() {
  const router = useRouter();
  const { userId } = useLocalSearchParams();
  console.log('ProfileScreen userId:', userId);

  const [profile, setProfile] = useState<any>(null);
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);

      // Busca dados do usuário
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, tag, level, total_xp, total_coins')
        .eq('id', userId)
        .single();

      // Busca MMOs do usuário
      const { data: gamesData, error: gamesError } = await supabase
        .from('user_games')
        .select('game_id, game_level, status, game:games(name)')
        .eq('user_id', userId);
      
      console.log('ProfileScreen userId:', userId);
      console.log('Supabase userError:', userError);
      console.log('Supabase userData:', userData);

      if (!userError && userData) setProfile(userData);
      if (!gamesError && gamesData) setGames(gamesData);

      setLoading(false);
    };
    if (userId) fetchProfile();
  }, [userId]);

  const getLevelTitle = (level: number) => {
    if (level >= 15) return 'MMO Legend';
    if (level >= 12) return 'World Master';
    if (level >= 9) return 'Epic Veteran';
    if (level >= 6) return 'Experienced Adventurer';
    if (level >= 3) return 'Explorer';
    return 'Novice';
  };

  const getLevelColor = (level: number) => {
    if (level >= 15) return '#fbbf24'; // Gold
    if (level >= 12) return '#a855f7'; // Purple
    if (level >= 9) return '#3b82f6'; // Blue
    if (level >= 6) return '#10b981'; // Green
    if (level >= 3) return '#f59e0b'; // Orange
    return '#6b7280'; // Gray
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Currently Playing':
        return '#10b981';
      case 'Already Played':
        return '#3b82f6';
      case 'Want to Play':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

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
    } catch (error) {
      Alert.alert('Error', 'Could not share profile');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center', marginTop: 40 }}>Loading profile...</Text>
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
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
          >
            <Share2 size={24} color="white" />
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
            <View style={[styles.avatar, { backgroundColor: getLevelColor(profile.level) }]}>
              <Text style={styles.avatarText}>{profile.tag.charAt(0).toUpperCase()}</Text>
            </View>
            <Text style={styles.userName}>{profile.tag}</Text>
            <Text style={styles.userTitle}>{getLevelTitle(profile.level)}</Text>
          </LinearGradient>

          {/* Stats Grid */}
          <View style={styles.statsContainer}>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <View style={styles.statIcon}>
                  <Trophy size={24} color="#8b5cf6" />
                </View>
                <Text style={styles.statNumber}>{profile.level}</Text>
                <Text style={styles.statLabel}>Level</Text>
              </View>

              <View style={styles.statCard}>
                <View style={styles.statIcon}>
                  <Star size={24} color="#fbbf24" />
                </View>
                <Text style={styles.statNumber}>{profile.total_xp}</Text>
                <Text style={styles.statLabel}>Total XP</Text>
              </View>

              <View style={styles.statCard}>
                <View style={styles.statIcon}>
                  <Coins size={24} color="#f59e0b" />
                </View>
                <Text style={styles.statNumber}>{profile.total_coins}</Text>
                <Text style={styles.statLabel}>Gold Coins</Text>
              </View>

              <View style={styles.statCard}>
                <View style={styles.statIcon}>
                  <Target size={24} color="#10b981" />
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
                        <Gamepad2 size={14} color="#8b5cf6" />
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
              <Share2 size={20} color="#8b5cf6" />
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