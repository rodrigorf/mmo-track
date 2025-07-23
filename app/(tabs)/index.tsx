import React, { useState, useEffect } from 'react';
import { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  Animated,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CreditCard as Edit3, ExternalLink, Star, Trophy, Target, ChevronUp, X, Trash2, Coins, Share2 } from 'lucide-react-native';
import { useUserStore } from '@/store/userStore';
import { useGameStore } from '@/store/gameStore';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import styles from '../styles/homeStyles';

export default function HomeScreen() {
  const router = useRouter();
  const { user, addXP, updateLevel, checkDailyReward, addCoins, logout } = useUserStore();
  const { userGames, setUserGames, updateGameLevel, removeGame, addGame } = useGameStore();
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showEditGameModal, setShowEditGameModal] = useState(false);
  const [selectedGameIndex, setSelectedGameIndex] = useState<number | null>(null);
  const [editLevel, setEditLevel] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [levelUpAnimations, setLevelUpAnimations] = useState<{ [key: number]: Animated.Value }>({});
  const [showCoinReward, setShowCoinReward] = useState(false);
  const [coinRewardData, setCoinRewardData] = useState<{
    amount: number;
    reason: string;
    title: string;
  }>({ amount: 1, reason: 'logging in today', title: 'Daily Reward!' });
  const [coinAnimation] = useState(new Animated.Value(0));
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);
  const [levelUpData, setLevelUpData] = useState<{
    newLevel: number;
    levelsGained: number;
    coinsEarned: number;
  }>({ newLevel: 1, levelsGained: 1, coinsEarned: 5 });
  const [levelUpAnimation] = useState(new Animated.Value(0));
  const [sparkleAnimation] = useState(new Animated.Value(0));
  const hasCheckedDailyReward = useRef(false);

  const levelThresholds = [100, 250, 500, 850, 1300, 1850, 2500, 3250, 4100, 5050, 6100, 7250, 8500, 9850, 11300];

  const statusOptions = [
    'Currently Playing',
    'Already Played',
    'Want to Play'
  ];

  useEffect(() => {
    if (!user) {
      router.replace('/');
    }
  }, [user]);

  // Initialize animations for each game
  useEffect(() => {
    const animations: { [key: number]: Animated.Value } = {};
    userGames.forEach((_, index) => {
      animations[index] = new Animated.Value(0);
    });
    setLevelUpAnimations(animations);
  }, [userGames.length]);

  // Check for daily reward on component mount
  useEffect(() => {
    if (!hasCheckedDailyReward.current) {
      hasCheckedDailyReward.current = true;
      const hasNewReward = checkDailyReward();
      if (hasNewReward) {
        setCoinRewardData({
          amount: 1,
          reason: 'logging in today',
          title: 'Daily Reward!'
        });
        // Show coin reward popup after a short delay
        setTimeout(() => {
          setShowCoinReward(true);
          // Start coin animation
          Animated.sequence([
            Animated.timing(coinAnimation, {
              toValue: 1,
              duration: 600,
              useNativeDriver: false,
            }),
            Animated.timing(coinAnimation, {
              toValue: 0,
              duration: 400,
              useNativeDriver: false,
            }),
          ]).start();
        }, 1000);
      }
    }
  }, []);

  const handleBlogClick = (title: string) => {
    const levelUpInfo = addXP(10);
    if (levelUpInfo.leveledUp) {
      showLevelUpReward(levelUpInfo.levelsGained);
    }
    Alert.alert('XP Ganho!', `+10 XP por ler: ${title}`);
  };

  const handleGameClick = (gameIndex: number) => {
    const game = userGames[gameIndex];
    setSelectedGameIndex(gameIndex);
    setEditLevel(game.level.toString());
    setEditStatus(game.status);
    setShowEditGameModal(true);
  };

  const handleSaveGameEdit = () => {
    if (selectedGameIndex === null) return;

    const level = parseInt(editLevel);
    if (!level || level < 1) {
      Alert.alert('Error', 'Level must be a number greater than 0.');
      return;
    }

    if (!editStatus) {
      Alert.alert('Error', 'Please select a status.');
      return;
    }

    const game = userGames[selectedGameIndex];
    const updatedGame = {
      ...game,
      level,
      status: editStatus,
    };

    addGame(updatedGame);
    const levelUpInfo = addXP(15);
    if (levelUpInfo.leveledUp) {
      showLevelUpReward(levelUpInfo.levelsGained);
    }
    setShowEditGameModal(false);
    Alert.alert('Success!', 'Game updated successfully!');
  };

  const handleRemoveGame = async () => {
    if (selectedGameIndex === null) return;

    const game = userGames[selectedGameIndex];

    Alert.alert(
      'Remove Game',
      `Are you sure you want to remove ${game.name} from your list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            // Remove do Supabase
            const { error } = await supabase
              .from('user_games')
              .delete()
              .eq('user_id', user.id)
              .eq('game_id', game.id);

            if (error) {
              Alert.alert('Error', 'Failed to remove game from your list.');
              return;
            }

            // Remove do estado local
            removeGame(selectedGameIndex);
            setShowEditGameModal(false);
            Alert.alert('Success!', 'Game removed from your list.');
          },
        },
      ]
    );
  };

  const handleLevelUp = (gameIndex: number) => {
    const game = userGames[gameIndex];
    
    // Trigger animation
    if (levelUpAnimations[gameIndex]) {
      Animated.sequence([
        Animated.timing(levelUpAnimations[gameIndex], {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }),
        Animated.timing(levelUpAnimations[gameIndex], {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
    }
    
    updateGameLevel(gameIndex, game.level + 1);
    const levelUpInfo = addXP(20);
    if (levelUpInfo.leveledUp) {
      showLevelUpReward(levelUpInfo.levelsGained);
    }
    Alert.alert('Level Up!', `${game.name} agora está no nível ${game.level + 1}! +20 XP`);
  };

  const getNextLevelXP = () => {
    return levelThresholds[user.level - 1] || levelThresholds[levelThresholds.length - 1];
  };

  const getXPProgress = () => {
    const nextLevelXP = getNextLevelXP();
    return nextLevelXP ? (user.total_xp / nextLevelXP) * 100 : 0;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Playing':
        return '#10b981';      // Verde
      case 'AlreadyPlayed':
        return '#3b82f6';      // Azul
      case 'WantToPlay':
        return '#f59e0b';      // Amarelo
      case 'Dropped':
        return '#ef4444';      // Vermelho (opcional)
      default:
        return '#6b7280';      // Cinza
    }
  };

  const handleAvatarPress = () => {
    router.push('/edit-profile');
  };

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

  const showLevelUpReward = (levelsGained: number) => {
    const coinsEarned = levelsGained * 5; // 5 coins per level
    addCoins(coinsEarned);
    
    setLevelUpData({
      newLevel: user.level,
      levelsGained: levelsGained,
      coinsEarned: coinsEarned
    });
    
    // Show level up modal with animations
    setTimeout(() => {
      setShowLevelUpModal(true);
      
      // Start celebration animations
      Animated.sequence([
        Animated.timing(levelUpAnimation, {
          toValue: 1,
          duration: 800,
          useNativeDriver: false,
        }),
      ]).start();
      
      // Sparkle animation loop
      Animated.loop(
        Animated.timing(sparkleAnimation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        })
      ).start();
    }, 500);
  };

  useEffect(() => {
    async function fetchUserGames() {
      if (!user) return;
      const { data, error } = await supabase
        .from('user_games')
        .select(`
          *,
          game:games (id, name, thumbnail)
        `)
        .eq('user_id', user.id);

      if (error) {
        console.log('Erro ao buscar jogos do usuário:', error);
        return;
      }

      // Mapeie os dados para o formato esperado pelo seu store
      const games = (data || []).map((row) => ({
        id: row.game_id,
        name: row.game?.name,
        image: row.game?.thumbnail,
        level: row.game_level,
        status: row.status,
        // outros campos se necessário
      }));

      setUserGames(games); // <-- use o método reativo
    }

    fetchUserGames();
  }, [user]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#8b5cf6', '#7c3aed']}
        style={styles.header}
      >
        <View style={styles.userInfo}>
          <TouchableOpacity onPress={handleAvatarPress} style={styles.avatar}>
            <View style={styles.avatarBorder} />
            <Text style={styles.avatarText}>
              {user?.tag ? user.tag.charAt(0).toUpperCase() : ''}
            </Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.userName}>
              {user?.tag ? `@${user.tag}` : ''}
            </Text>
            <Text style={styles.userTitle}>
              {user ? `${getLevelTitle(user.level)} - Level:${user.level}` : ''}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', marginLeft: 'auto' }}>
            <TouchableOpacity
              style={styles.shareProfileButton}
              onPress={() => router.push(`/profile/${user.tag}`)}
            >
              <Share2 size={20} color="white" />
            </TouchableOpacity>
            {/* <TouchableOpacity
              style={[styles.shareProfileButton, { marginLeft: 8 }]}
              onPress={logout}
            >
              <X size={20} color="white" />
            </TouchableOpacity> */}
          </View>
        </View>

        {/* XP Progress */}
        <View style={styles.coinsSection}>
          <View style={styles.coinsContainer}>
            <Coins size={20} color="#fbbf24" />
            <Text style={styles.coinsText}>{user.total_coins}</Text>
            <Text style={styles.coinsLabel}>Gold Coins</Text>
          </View>
        </View>

        <View style={styles.xpSection}>
          <View style={styles.xpHeader}>
            <View style={styles.xpLabelContainer}>
              <Star size={16} color="#fbbf24" />
              <Text style={styles.levelText}>Progress to Level {user.level + 1}</Text>
            </View>
            <Text style={styles.xpText}>{user.total_xp} / {getNextLevelXP()} XP</Text>
          </View>
          <View style={styles.xpBarContainer}>
            <LinearGradient
              colors={['#10b981', '#34d399']}
              style={[styles.xpBar, { width: `${Math.min(getXPProgress(), 100)}%` }]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          </View>
          <Text style={styles.xpPercentage}>
            {isNaN(getXPProgress()) ? '0' : Math.round(getXPProgress())}% complete
          </Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* My MMOs Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My MMOs</Text>
          
          {userGames.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No games added yet.</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/add-game')}>
                <Text style={styles.emptySubtext}>Add your first MMO!</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.gamesList}>
              {/* Fixed Add New MMO Item */}
              <TouchableOpacity
                style={styles.addGameCard}
                onPress={() => router.push('/(tabs)/add-game')}
                activeOpacity={0.7}
              >
                <View style={styles.addGameContent}>
                  <View style={styles.addGameIcon}>
                    <Text style={styles.addGameIconText}>+</Text>
                  </View>
                  <View style={styles.addGameInfo}>
                    <Text style={styles.addGameText}>Add a new MMO</Text>
                    <Text style={styles.addGameSubtext}>Track your progress</Text>
                  </View>
                </View>
              </TouchableOpacity>

              {userGames.map((game, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.gameCard}
                  onPress={() => handleGameClick(index)}
                >
                  <View style={styles.gameInfo}>
                    <Text style={styles.gameName}>{game.name}</Text>
                    <View style={styles.gameDetails}>
                      <Text style={styles.gameLevel}>⭐ Level {game.level}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: getStatusColor(game.status) + '20' }]}>
                        <Text style={[styles.statusText, { color: getStatusColor(game.status) }]}>
                          {game.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.gameActions}>
                    <TouchableOpacity
                      style={styles.levelUpButton}
                      onPress={() => handleLevelUp(index)}
                    >
                      <Animated.View style={[
                        styles.levelUpArrow,
                        {
                          backgroundColor: levelUpAnimations[index] ? levelUpAnimations[index].interpolate({
                            inputRange: [0, 1],
                            outputRange: ['transparent', '#8b5cf6']
                          }) : 'transparent'
                        }
                      ]}>
                        <ChevronUp size={16} color="#8b5cf6" />
                      </Animated.View>
                      <Text style={styles.levelUpText}>Level Up</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Avatar Modal */}
      <Modal
        visible={showAvatarModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAvatarModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Player Profile</Text>
            </View>
            
            <View style={styles.profileSection}>
              <View style={[styles.largeAvatar, { backgroundColor: getLevelColor(user.level) }]}>
                <Text style={styles.largeAvatarText}>{user.tag.charAt(0).toUpperCase()}</Text>
              </View>
              
              <Text style={styles.profileName}>{user.tag}</Text>
              <Text style={styles.profileTitle}>{getLevelTitle(user.level)}</Text>
              
              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Trophy size={20} color="#8b5cf6" />
                  <Text style={styles.statNumber}>{user.level}</Text>
                  <Text style={styles.statLabel}>Level</Text>
                </View>
                
                <View style={styles.statItem}>
                  <Star size={20} color="#fbbf24" />
                  <Text style={styles.statNumber}>{user.xp}</Text>
                  <Text style={styles.statLabel}>Total XP</Text>
                </View>
                
                <View style={styles.statItem}>
                  <Target size={20} color="#10b981" />
                  <Text style={styles.statNumber}>{userGames.length}</Text>
                  <Text style={styles.statLabel}>MMOs</Text>
                </View>
              </View>
            </View>
            
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowAvatarModal(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Game Modal */}
      <Modal
        visible={showEditGameModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowEditGameModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.editModalContent}>
            <View style={styles.editModalHeader}>
              <Text style={styles.editModalTitle}>
                Edit {selectedGameIndex !== null ? userGames[selectedGameIndex]?.name : ''}
              </Text>
              <TouchableOpacity
                style={styles.closeModalButton}
                onPress={() => setShowEditGameModal(false)}
              >
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.editForm}>
              <View style={styles.editFormGroup}>
                <Text style={styles.editLabel}>Level</Text>
                <TextInput
                  style={styles.editInput}
                  value={editLevel}
                  onChangeText={setEditLevel}
                  placeholder="Enter level"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.editFormGroup}>
                <Text style={styles.editLabel}>Status</Text>
                <View style={styles.editStatusOptions}>
                  {statusOptions.map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        styles.editStatusOption,
                        editStatus === status && styles.editStatusOptionSelected
                      ]}
                      onPress={() => setEditStatus(status)}
                    >
                      <Text style={[
                        styles.editStatusOptionText,
                        editStatus === status && styles.editStatusOptionTextSelected
                      ]}>
                        {status}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.editModalActions}>
              <TouchableOpacity
                style={styles.saveEditButton}
                onPress={handleSaveGameEdit}
              >
                <Text style={styles.saveEditButtonText}>Save Changes</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.removeGameButton}
                onPress={handleRemoveGame}
              >
                <Trash2 size={16} color="#ef4444" />
                <Text style={styles.removeGameButtonText}>Remove Game</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Level Up Celebration Modal */}
      <Modal
        visible={showLevelUpModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLevelUpModal(false)}
      >
        <View style={styles.levelUpModalOverlay}>
          <Animated.View style={[
            styles.levelUpModalContent,
            {
              transform: [{
                scale: levelUpAnimation.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.3, 1.1, 1]
                })
              }],
              opacity: levelUpAnimation
            }
          ]}>
            {/* Sparkle Effects */}
            <Animated.View style={[
              styles.sparkleEffect,
              styles.sparkle1,
              {
                transform: [{
                  rotate: sparkleAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '360deg']
                  })
                }],
                opacity: sparkleAnimation.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.3, 1, 0.3]
                })
              }
            ]}>
              <Text style={styles.sparkleText}>✨</Text>
            </Animated.View>
            
            <Animated.View style={[
              styles.sparkleEffect,
              styles.sparkle2,
              {
                transform: [{
                  rotate: sparkleAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['360deg', '0deg']
                  })
                }],
                opacity: sparkleAnimation.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.5, 1, 0.5]
                })
              }
            ]}>
              <Text style={styles.sparkleText}>⭐</Text>
            </Animated.View>
            
            <Animated.View style={[
              styles.sparkleEffect,
              styles.sparkle3,
              {
                transform: [{
                  rotate: sparkleAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '360deg']
                  })
                }],
                opacity: sparkleAnimation.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.4, 1, 0.4]
                })
              }
            ]}>
              <Text style={styles.sparkleText}>🌟</Text>
            </Animated.View>
            
            {/* Main Content */}
            <LinearGradient
              colors={['#fbbf24', '#f59e0b', '#d97706']}
              style={styles.levelUpBadge}
            >
              <Trophy size={48} color="white" />
            </LinearGradient>
            
            <Text style={styles.levelUpTitle}>🎉 LEVEL UP! 🎉</Text>
            <Text style={styles.levelUpLevel}>Level {levelUpData.newLevel}</Text>
            <Text style={styles.levelUpSubtitle}>{getLevelTitle(levelUpData.newLevel)}</Text>
            
            {/* Rewards Section */}
            <View style={styles.rewardsSection}>
              <Text style={styles.rewardsTitle}>Rewards Earned:</Text>
              <View style={styles.rewardItem}>
                <Coins size={20} color="#fbbf24" />
                <Text style={styles.rewardText}>+{levelUpData.coinsEarned} Gold Coins</Text>
              </View>
              {levelUpData.levelsGained > 1 && (
                <Text style={styles.multiLevelText}>
                  Amazing! You gained {levelUpData.levelsGained} levels!
                </Text>
              )}
            </View>
            
            {/* Achievement Message */}
            <View style={styles.achievementSection}>
              <Text style={styles.achievementText}>
                🏆 You're becoming a true MMO master! Keep tracking your progress to unlock more rewards!
              </Text>
            </View>
            
            <TouchableOpacity
              style={styles.levelUpCloseButton}
              onPress={() => {
                setShowLevelUpModal(false);
                sparkleAnimation.setValue(0);
                levelUpAnimation.setValue(0);
              }}
            >
              <LinearGradient
                colors={['#8b5cf6', '#7c3aed']}
                style={styles.levelUpCloseGradient}
              >
                <Text style={styles.levelUpCloseText}>Continue Adventure!</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>

      {/* Daily Coin Reward Modal */}
      <Modal
        visible={showCoinReward}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCoinReward(false)}
      >
        <View style={styles.rewardModalOverlay}>
          <View style={styles.rewardModalContent}>
            <Animated.View style={[
              styles.coinRewardContainer,
              {
                transform: [{
                  scale: coinAnimation.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.5, 1.2, 1]
                  })
                }],
                opacity: coinAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.3, 1]
                })
              }
            ]}>
              <LinearGradient
                colors={['#fbbf24', '#f59e0b']}
                style={styles.coinIcon}
              >
                <Coins size={40} color="white" />
              </LinearGradient>
            </Animated.View>
            
            <Text style={styles.rewardTitle}>{coinRewardData.title}</Text>
            <Text style={styles.rewardDescription}>
              You earned {coinRewardData.amount} Gold Coin{coinRewardData.amount > 1 ? 's' : ''} for {coinRewardData.reason}!
            </Text>
            <Text style={styles.rewardSubtext}>
              {coinRewardData.title === 'Daily Reward!' 
                ? 'Come back tomorrow for another reward' 
                : 'Keep playing to earn more rewards!'}
            </Text>
            
            <TouchableOpacity
              style={styles.rewardCloseButton}
              onPress={() => setShowCoinReward(false)}
            >
              <Text style={styles.rewardCloseText}>Awesome!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}