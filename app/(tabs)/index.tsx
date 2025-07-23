import React from 'react';
import {
  View,
  Text,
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
import styles from '../styles/homeStyles';
import { useHomeLogic } from '../logic/_useHomeLogic';

export default function HomeScreen() {
  const logic = useHomeLogic();

  // Exemplo de agrupamento (tópico 2)
  const { user, userGames } = logic;
  const { showAvatarModal, setShowAvatarModal, showEditGameModal, setShowEditGameModal, selectedGameIndex, setSelectedGameIndex, editLevel, setEditLevel, editStatus, setEditStatus, levelUpAnimations, showCoinReward, setShowCoinReward, coinRewardData, coinAnimation, showLevelUpModal, setShowLevelUpModal, levelUpData, levelUpAnimation, sparkleAnimation } = logic.modals || logic; // caso você já tenha agrupado no hook
  const { handleGameClick, handleLevelUp, handleSaveGameEdit, handleRemoveGame, handleAvatarPress } = logic.handlers || logic;
  const { getNextLevelXP, getXPProgress, getStatusColor, getLevelTitle, getLevelColor } = logic.utils || logic;
  const statusOptions = logic.statusOptions || [];

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#8b5cf6', '#7c3aed']}
        style={styles.header}
      >
        <View style={styles.userInfo}>
          <TouchableOpacity onPress={handleAvatarPress} style={styles.avatarContainer}>
            <View style={styles.avatarBorder} />
            {user?.avatar_url ? (
              <Image 
                source={{ uri: user.avatar_url }} 
              <View style={[styles.largeAvatar, { backgroundColor: getLevelColor(user?.level || 1) }]}>
                <Text style={styles.largeAvatarText}>
                  {user?.tag ? user.tag.charAt(0).toUpperCase() : 'U'}
                </Text>
              />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user?.tag ? user.tag.charAt(0).toUpperCase() : ''}
                </Text>
              </View>
            )}
          </TouchableOpacity>
            <Text style={styles.profileName}>{user?.tag || 'Usuário'}</Text>
            <Text style={styles.profileTitle}>{getLevelTitle(user?.level || 1)}</Text>
              {user?.tag ? `@${user.tag}` : 'Usuário'}
            </Text>
            <Text style={styles.userTitle}>
              {user ? `${getLevelTitle(user.level)} - Level: ${user.level}` : 'Carregando...'}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', marginLeft: 'auto' }}>
            <TouchableOpacity
              style={styles.shareProfileButton}
              onPress={() => logic.router.push(`/profile/${user.tag}`)}
            >
              <Share2 size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* XP Progress */}
        <View style={styles.coinsSection}>
          <View style={styles.coinsContainer}>
            <Coins size={20} color="#fbbf24" />
            <Text style={styles.coinsText}>{user?.total_coins || 0}</Text>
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
            <View style={styles.xpBarBackground} />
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
              <TouchableOpacity onPress={() => logic.router.push('/(tabs)/add-game')}>
                <Text style={styles.emptySubtext}>Add your first MMO!</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.gamesList}>
              {/* Fixed Add New MMO Item */}
              <TouchableOpacity
                style={styles.addGameCard}
                onPress={() => logic.router.push('/(tabs)/add-game')}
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
              {user?.avatar_url ? (
                <Image source={{ uri: user.avatar_url }} style={styles.largeAvatar} />
              ) : (
                <View style={[styles.largeAvatar, { backgroundColor: getLevelColor(user.level) }]}>
                  <Text style={styles.largeAvatarText}>{user.tag.charAt(0).toUpperCase()}</Text>
                </View>
              )}
              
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
                  <Text style={styles.statNumber}>{user.total_xp}</Text>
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

                <Text style={styles.statNumber}>{user?.level || 1}</Text>
              <TouchableOpacity
                style={styles.saveEditButton}
                onPress={handleSaveGameEdit}
              >
                <Text style={styles.saveEditButtonText}>Save Changes</Text>
                <Text style={styles.statNumber}>{user?.total_xp || 0}</Text>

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