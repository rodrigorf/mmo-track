import { useState, useEffect, useRef } from 'react';
import { Alert, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/userStore';
import { useGameStore } from '@/store/gameStore';
import Toast from 'react-native-toast-message';

export function useHomeLogic() {
  const router = useRouter();
  const { user, addXP, updateLevel, checkDailyReward, addCoins, logout } = useUserStore();
  const { userGames, setUserGames, updateGameLevel, removeGame, addGame } = useGameStore();

  // UI States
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

  // Constantes
  const levelThresholds = [100, 250, 500, 850, 1300, 1850, 2500, 3250, 4100, 5050, 6100, 7250, 8500, 9850, 11300];
  const statusOptions = [
    'Currently Playing',
    'Already Played',
    'Want to Play'
  ];
  const statusMap = {
    'Currently Playing': 'Playing',
    'Already Played': 'AlreadyPlayed',
    'Want to Play': 'WantToPlay',
  };

  // Redireciona se não estiver logado
  useEffect(() => {
    if (!user?.id) {
      router.replace('/');
    }
  }, [user]);

  // Inicializa animações para cada game
  useEffect(() => {
    const animations: { [key: number]: Animated.Value } = {};
    userGames.forEach((_, index) => {
      animations[index] = new Animated.Value(0);
    });
    setLevelUpAnimations(animations);
  }, [userGames.length]);

  // Busca games do usuário no Supabase
  useEffect(() => {
    async function fetchUserGames() {
      if (!user?.id) return;
      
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

      const games = (data || []).map((row) => ({
        id: row.game_id,
        name: row.game?.name,
        image: row.game?.thumbnail,
        level: row.game_level,
        status: row.status,
      }));

      setUserGames(games);
    }

    fetchUserGames();
  }, [user]);

  // Handlers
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

  const handleSaveGameEdit = async () => {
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

    // Atualiza no Supabase
    const { error } = await supabase
      .from('user_games')
      .update({
        game_level: level,
        status: statusMap[editStatus] || game.status,
      })
      .eq('user_id', user.id)
      .eq('game_id', game.id);

    if (error) {
      Alert.alert('Error', 'Failed to update game in the database.');
      return;
    }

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
            const { error } = await supabase
              .from('user_games')
              .delete()
              .eq('user_id', user.id)
              .eq('game_id', game.id);

            if (error) {
              Alert.alert('Error', 'Failed to remove game from your list.');
              return;
            }

            removeGame(selectedGameIndex);
            setShowEditGameModal(false);
            Alert.alert('Success!', 'Game removed from your list.');
          },
        },
      ]
    );
  };

  const handleLevelUp = async (gameIndex: number) => {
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

    // Atualiza o game no banco
    const { error } = await supabase
      .from('user_games')
      .update({ game_level: game.level + 1 })
      .eq('user_id', user.id)
      .eq('game_id', game.id);

    if (error) {
      Toast.show({
        type: 'error',
        text1: 'Erro',
        text2: 'Failed to update game level in the database.',
        position: 'bottom',
      });
      return;
    }

    updateGameLevel(gameIndex, game.level + 1);

    // Adiciona XP e verifica se subiu de nível
    const levelUpInfo = addXP(20);

    // Atualiza XP no banco
    await supabase
      .from('users')
      .update({ total_xp: user.total_xp + 20 })
      .eq('id', user.id);

    // Se subiu de nível, atualiza também o level no banco
    if (levelUpInfo.leveledUp) {
      await supabase
        .from('users')
        .update({ level: user.level + levelUpInfo.leveledUp })
        .eq('id', user.id);

      showLevelUpReward(levelUpInfo.leveledUp);
    }

    Toast.show({
      type: 'success',
      text1: 'Level Up!',
      text2: `${game.name} is now at level ${game.level + 1}! +20 XP`,
      position: 'bottom',
    });
  };

  // Utilitários
  const getNextLevelXP = () => {
    const currentLevel = user?.level || 1;
    return levelThresholds[currentLevel - 1] || levelThresholds[levelThresholds.length - 1];
  };

  // const getXPProgress = () => {
  //   const nextLevelXP = getNextLevelXP();
  //   const currentXP = user?.total_xp || 0;
  //   return nextLevelXP ? (currentXP / nextLevelXP) * 100 : 0;
  // };

  function getXPProgress() {
    const thresholds = [100, 250, 500, 850, 1300, 1850, 2500, 3250, 4100, 5050, 6100, 7250, 8500, 9850, 11300];
    const currentLevel = user?.level || 1;
    const prevThreshold = currentLevel > 1 ? thresholds[currentLevel - 2] : 0;
    const nextThreshold = thresholds[currentLevel - 1];

    // XP relativo ao nível atual
    const xpInCurrentLevel = (user?.total_xp || 0) - prevThreshold;
    const xpNeeded = nextThreshold - prevThreshold;

    // Retorna porcentagem correta
    return Math.max(0, Math.min((xpInCurrentLevel / xpNeeded) * 100, 100));
  }

  function normalizeStatus(status: string) {
    switch (status.trim().toLowerCase()) {
      case 'want to play':
      case 'wanttoplay':
        return 'WantToPlay';
      case 'playing':
        return 'Playing';
      case 'completed':
        return 'Completed';
      case 'already played':
      case 'alreadyplayed':
        return 'AlreadyPlayed';
      case 'dropped':
        return 'Dropped';
      default:
        return status;
    }
  }
  
  function getStatusLabel(status: string) {
    switch (normalizeStatus(status)) {
      case 'WantToPlay':
        return 'Want to Play';
      case 'Playing':
        return 'Playing';
      case 'Completed':
        return 'Completed';
      default:
        return status;
    }
  }

  const getStatusColor = (status: string) => {
    switch (normalizeStatus(status)) {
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

  const showLevelUpReward = async (levelsGained: number) => {
    const coinsEarned = levelsGained * 5;
    addCoins(coinsEarned);

    // Atualize o banco de dados
    await supabase
      .from('users')
      .update({ total_coins: (user.total_coins || 0) + coinsEarned })
      .eq('id', user.id);

    setLevelUpData({
      newLevel: user?.level || 1,
      levelsGained: levelsGained,
      coinsEarned: coinsEarned
    });

    setTimeout(() => {
      setShowLevelUpModal(true);

      Animated.sequence([
        Animated.timing(levelUpAnimation, {
          toValue: 1,
          duration: 800,
          useNativeDriver: false,
        }),
      ]).start();

      Animated.loop(
        Animated.timing(sparkleAnimation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        })
      ).start();
    }, 500);
  };

  // Check daily reward and first access
  useEffect(() => {
    async function checkFirstAccessToday() {
      if (!user?.id || hasCheckedDailyReward.current) return;
      hasCheckedDailyReward.current = true;

      const { data, error } = await supabase.auth.getUser();
      if (error) {
        console.log('Erro ao buscar usuário autenticado:', error);
        return;
      }
      const lastSignInAt = data.user?.last_sign_in_at;
      if (!lastSignInAt) return;

      const lastLoginDate = new Date(lastSignInAt);
      const today = new Date();
      const isSameDay =
        lastLoginDate.getDate() === today.getDate() &&
        lastLoginDate.getMonth() === today.getMonth() &&
        lastLoginDate.getFullYear() === today.getFullYear();

      if (!isSameDay) {
        addXP(10);
        addCoins(1);
        await supabase
          .from('users')
          .update({ total_coins: (user.total_coins || 0) + 1 })
          .eq('id', user.id);

        setCoinRewardData({
          amount: 1,
          reason: 'primeiro acesso do dia',
          title: 'Daily Reward!',
        });

        setTimeout(() => {
          setShowCoinReward(true);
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

    checkFirstAccessToday();
  }, [user?.id]);

  return {
    // Stores
    user,
    userGames,
    statusOptions,
    // UI States
    showAvatarModal,
    setShowAvatarModal,
    showEditGameModal,
    setShowEditGameModal,
    selectedGameIndex,
    setSelectedGameIndex,
    editLevel,
    setEditLevel,
    editStatus,
    setEditStatus,
    levelUpAnimations,
    showCoinReward,
    setShowCoinReward,
    coinRewardData,
    coinAnimation,
    showLevelUpModal,
    setShowLevelUpModal,
    levelUpData,
    levelUpAnimation,
    sparkleAnimation,
    // Handlers
    handleBlogClick,
    handleGameClick,
    handleSaveGameEdit,
    handleRemoveGame,
    handleLevelUp,
    handleAvatarPress,
    // Utils
    getNextLevelXP,
    getXPProgress,
    getStatusColor,
    getStatusLabel,
    getLevelTitle,
    getLevelColor,
    showLevelUpReward,
    logout,
    router,
  };
}