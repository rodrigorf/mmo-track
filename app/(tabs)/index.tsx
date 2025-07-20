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
import { CreditCard as Edit3, ExternalLink, Star, Trophy, Target, ChevronUp, X, Trash2, Coins, Share2, LogOut } from 'lucide-react-native';
import { useUserStore } from '@/store/userStore';
import { useGameStore } from '@/store/gameStore';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();
  const { user, addXP, updateLevel, checkDailyReward, addCoins, logout } = useUserStore();
  const { userGames, updateGameLevel, removeGame, addGame, clearAllGames } = useGameStore();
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

  const handleRemoveGame = () => {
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
          onPress: () => {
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
    return (user.xp / nextLevelXP) * 100;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Jogando Atualmente':
        return '#10b981';
      case 'Já Joguei':
        return '#3b82f6';
      case 'Quero Jogar':
        return '#f59e0b';
      default:
        return '#6b7280';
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

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout? All your progress will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            logout();
            clearAllGames();
            router.replace('/');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#8b5cf6', '#7c3aed']}
        style={styles.header}
      >
        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <LogOut size={20} color="white" />
        </TouchableOpacity>

        {/* Level Showcase */}
        <View style={styles.levelShowcase}>
          <View style={styles.levelBadge}>
            <Trophy size={24} color="#fbbf24" />
            <Text style={styles.levelNumber}>{user.level}</Text>
          </View>
          <View style={styles.levelInfo}>
            <Text style={styles.levelTitle}>{getLevelTitle(user.level)}</Text>
            <Text style={styles.levelSubtitle}>MMOTrack Level {user.level}</Text>
          </View>
          <TouchableOpacity
            style={styles.shareProfileButton}
            onPress={() => router.push(`/profile/${user.name}`)}
          >
            <Share2 size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* XP Progress */}
        <View style={styles.coinsSection}>
          <View style={styles.coinsContainer}>
            <Coins size={20} color="#fbbf24" />
            <Text style={styles.coinsText}>{user.coins}</Text>
            <Text style={styles.coinsLabel}>Gold Coins</Text>
          </View>
        </View>

        <View style={styles.xpSection}>
          <View style={styles.xpHeader}>
            <View style={styles.xpLabelContainer}>
              <Star size={16} color="#fbbf24" />
              <Text style={styles.levelText}>Progress to Level {user.level + 1}</Text>
            </View>
            <Text style={styles.xpText}>{user.xp} / {getNextLevelXP()} XP</Text>
          </View>
          <View style={styles.xpBarContainer}>
            <LinearGradient
              colors={['#10b981', '#34d399']}
              style={[styles.xpBar, { width: `${Math.min(getXPProgress(), 100)}%` }]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          </View>
          <Text style={styles.xpPercentage}>{Math.round(getXPProgress())}% complete</Text>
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

        {/* CTA Section */}
        <LinearGradient
          colors={['#8b5cf6', '#7c3aed']}
          style={styles.ctaSection}
        >
          <Text style={styles.ctaTitle}>Visit MMORPG.blog</Text>
          <Text style={styles.ctaDescription}>
            Guides, reviews and news about the MMORPG world
          </Text>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => {
              addXP(5);
              Alert.alert('XP Gained!', '+5 XP for visiting the blog!');
            }}
          >
            <Text style={styles.ctaButtonText}>Visit Blog</Text>
            <ExternalLink size={16} color="#8b5cf6" style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        </LinearGradient>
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
                <Text style={styles.largeAvatarText}>{user.name.charAt(0).toUpperCase()}</Text>
              </View>
              
              <Text style={styles.profileName}>{user.name}</Text>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    padding: 24,
    paddingTop: 50,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    position: 'relative',
  },
  logoutButton: {
    position: 'absolute',
    top: 10,
    right: 16,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  levelShowcase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    paddingVertical: 8,
  },
  levelBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 3,
    borderColor: '#fbbf24',
  },
  levelNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 4,
  },
  levelInfo: {
    flex: 1,
    alignItems: 'center',
  },
  levelTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  levelSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  shareProfileButton: {
    position: 'absolute',
    right: 0,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    position: 'relative',
  },
  avatarBorder: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: '#fbbf24',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  userTitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  xpSection: {
    marginTop: 8,
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  xpLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  levelText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  xpText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  xpBarContainer: {
    height: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 6,
  },
  xpBar: {
    height: '100%',
    borderRadius: 8,
  },
  xpPercentage: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  coinsSection: {
    marginBottom: 12,
  },
  coinsContainer: {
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
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 8,
    marginRight: 4,
  },
  coinsLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginLeft: 4,
  },
  content: {
    flex: 1,
    padding: 24,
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
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8b5cf6',
    textDecorationLine: 'underline',
    fontWeight: '600',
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
    gap: 16,
  },
  gameLevel: {
    fontSize: 14,
    color: '#6b7280',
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
  gameActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  levelUpButton: {
    alignItems: 'center',
    gap: 4,
    gap: 4,
  },
  levelUpArrow: {
    padding: 4,
  },
  levelUpText: {
    fontSize: 10,
    color: '#8b5cf6',
    fontWeight: '600',
  },
  levelUpText: {
    fontSize: 10,
    color: '#8b5cf6',
    fontWeight: '600',
  },
  ctaSection: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  ctaDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 16,
  },
  ctaButton: {
    backgroundColor: 'white',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8b5cf6',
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
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  largeAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  largeAvatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  profileTitle: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  closeButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  // Edit Game Modal Styles
  editModalContent: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  editModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  editModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    flex: 1,
  },
  closeModalButton: {
    padding: 4,
  },
  editForm: {
    marginBottom: 24,
  },
  editFormGroup: {
    marginBottom: 20,
  },
  editLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#f9fafb',
    color: '#1f2937',
  },
  editStatusOptions: {
    gap: 8,
  },
  editStatusOption: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#f9fafb',
  },
  editStatusOptionSelected: {
    borderColor: '#8b5cf6',
    backgroundColor: '#f3f4f6',
  },
  editStatusOptionText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  editStatusOptionTextSelected: {
    color: '#8b5cf6',
    fontWeight: '600',
  },
  editModalActions: {
    gap: 12,
  },
  saveEditButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  saveEditButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  removeGameButton: {
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  removeGameButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
  // Add Game Card Styles
  addGameCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#8b5cf6',
    borderStyle: 'dashed',
    marginBottom: 12,
    opacity: 0.8,
  },
  addGameContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addGameIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 2,
    borderColor: '#8b5cf6',
    borderStyle: 'dashed',
  },
  addGameIconText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8b5cf6',
  },
  addGameInfo: {
    flex: 1,
  },
  addGameText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8b5cf6',
    marginBottom: 4,
  },
  addGameSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  // Daily Reward Modal Styles
  rewardModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  rewardModalContent: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  coinRewardContainer: {
    marginBottom: 24,
  },
  coinIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#fbbf24',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  rewardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  rewardDescription: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  rewardSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: 24,
  },
  rewardCloseButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 20,
    paddingHorizontal: 32,
    paddingVertical: 12,
  },
  rewardCloseText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  // Level Up Modal Styles
  levelUpModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  levelUpModalContent: {
    backgroundColor: 'white',
    borderRadius: 32,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 15,
    position: 'relative',
    overflow: 'visible',
  },
  sparkleEffect: {
    position: 'absolute',
    zIndex: 10,
  },
  sparkle1: {
    top: -20,
    left: 20,
  },
  sparkle2: {
    top: 40,
    right: -10,
  },
  sparkle3: {
    bottom: 60,
    left: -15,
  },
  sparkleText: {
    fontSize: 24,
  },
  levelUpBadge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#fbbf24',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  levelUpTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  levelUpLevel: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#8b5cf6',
    marginBottom: 4,
  },
  levelUpSubtitle: {
    fontSize: 18,
    color: '#6b7280',
    marginBottom: 24,
    textAlign: 'center',
  },
  rewardsSection: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  rewardsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    textAlign: 'center',
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  rewardText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  multiLevelText: {
    fontSize: 14,
    color: '#8b5cf6',
    textAlign: 'center',
    fontWeight: '600',
    marginTop: 8,
  },
  achievementSection: {
    backgroundColor: '#f0f9ff',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  achievementText: {
    fontSize: 14,
    color: '#0369a1',
    textAlign: 'center',
    lineHeight: 20,
  },
  levelUpCloseButton: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  levelUpCloseGradient: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    alignItems: 'center',
  },
  levelUpCloseText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
});