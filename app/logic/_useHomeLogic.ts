import { useState, useEffect, useRef } from 'react';
import { Alert, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/supabase/supabase';
import { useUserStore } from '@/store/userStore';
import { useGameStore } from '@/store/gameStore';
import { statusOptions, statusMap, xpRewards, coinRewards } from '../../config';
import Toast from 'react-native-toast-message';
import { canGameLevelUp, incrementGameLevelUp, clearOldData } from '../../utils/dailyLimits';
import {
  getNextLevelXP,
  getXPProgress,
  getStatusColor,
  getStatusLabel,
  getLevelTitle,
  getLevelColor,
} from './gameUtils';

// Flag global para evitar múltiplas execuções do daily reward
let globalHasCheckedDailyReward = false;

// Estado global para o modal de coin reward (para evitar reset por re-renderização)
let globalShowCoinReward = false;
let globalCoinRewardData = { amount: 5, reason: 'logging in today', title: 'Daily Reward!' };
const globalCoinRewardListeners: Array<(value: boolean) => void> = [];

// Cache global para preservar valores de XP e coins do reward
let globalRewardCache = {
  xpGained: 0,
  coinsGained: 0,
  originalXP: 0,
  originalCoins: 0,
  hasAppliedReward: false,
};

// Função para resetar o flag (útil no logout)
export const resetDailyRewardFlag = () => {
  globalHasCheckedDailyReward = false;
  globalShowCoinReward = false;
  globalRewardCache = {
    xpGained: 0,
    coinsGained: 0,
    originalXP: 0,
    originalCoins: 0,
    hasAppliedReward: false,
  };
  console.log('🔄 Flag de daily reward e cache resetados');
};

export function useHomeLogic() {

  console.log('🏠 useHomeLogic hook iniciando/re-executando');

  const router = useRouter();
  const { user, addXP, addCoins, logout } = useUserStore();
  const { userGames, setUserGames, updateGameLevel, removeGame, addGame } = useGameStore();
  
  console.log('🏠 user.id:', user?.id, 'user.level:', user?.level, 'user.total_coins:', user?.total_coins);

  // UI States
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showEditGameModal, setShowEditGameModal] = useState(false);
  const [selectedGameIndex, setSelectedGameIndex] = useState<number | null>(null);
  const [editLevel, setEditLevel] = useState('');
  const [editStatus, setEditStatus] = useState<keyof typeof statusMap>('Currently Playing');
  const [levelUpAnimations, setLevelUpAnimations] = useState<{ [key: number]: Animated.Value }>({});
  const [showCoinReward, setShowCoinRewardLocal] = useState(() => {
    console.log('🪙 useState showCoinReward inicializando com:', globalShowCoinReward);
    return globalShowCoinReward;
  });
  
  // Wrapper com log para debug que atualiza tanto local quanto global
  const setShowCoinReward = (value: boolean) => {
    console.log('🪙 setShowCoinReward called with:', value);
    console.log('🪙 Stack trace:', new Error().stack);
    globalShowCoinReward = value;
    setShowCoinRewardLocal(value);
    // Notifica outros listeners se necessário
    globalCoinRewardListeners.forEach(listener => listener(value));
  };
  
  const [coinRewardData, setCoinRewardDataLocal] = useState(() => globalCoinRewardData);
  
  // Wrapper para coinRewardData
  const setCoinRewardData = (data: typeof globalCoinRewardData) => {
    globalCoinRewardData = data;
    setCoinRewardDataLocal(data);
  };
  const [coinAnimation] = useState(new Animated.Value(0));
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);
  const [levelUpData, setLevelUpData] = useState<{
    newLevel: number;
    levelsGained: number;
    coinsEarned: number;
  }>({ newLevel: 1, levelsGained: 1, coinsEarned: coinRewards.levelUpUser });
  const [levelUpAnimation] = useState(new Animated.Value(0));
  const [sparkleAnimation] = useState(new Animated.Value(0));
  const lastGamesRef = useRef<string>('');

  // Redirects if not logged in
  const hasRedirected = useRef(false);
  useEffect(() => {
    if (!user?.id && !hasRedirected.current) {
      hasRedirected.current = true;
    }
  }, [user?.id]);

  // Limpeza de dados antigos do sistema de limites diários
  useEffect(() => {
    clearOldData();
  }, []);

  // Debug: monitora mudanças no showCoinReward
  useEffect(() => {
    console.log('🪙 showCoinReward changed to:', showCoinReward);
  }, [showCoinReward]);

  // Verificação para preservar valores do reward em caso de re-execução
  useEffect(() => {
    if (globalRewardCache.hasAppliedReward && user?.id) {
      const currentCoins = user.total_coins || 0;
      const expectedCoins = globalRewardCache.originalCoins + globalRewardCache.coinsGained;
      
      console.log('💰 Verificando preservação do reward:');
      console.log('💰 Coins atuais:', currentCoins, 'Esperados:', expectedCoins);
      console.log('💰 Original:', globalRewardCache.originalCoins, 'Ganho:', globalRewardCache.coinsGained);
      
      // Se os coins estão abaixo do esperado, significa que houve um "refresh" que apagou os valores
      if (currentCoins < expectedCoins) {
        console.log('⚠️ DETECTADO: Valores do reward foram apagados! Restaurando...');
        addCoins(globalRewardCache.coinsGained);
        addXP(globalRewardCache.xpGained);
        console.log('✅ Valores do reward restaurados');
      } else {
        console.log('✅ Valores do reward preservados corretamente');
      }
    }
  }, [user?.total_coins, user?.level]);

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
    console.log('🎮 fetchUserGames useEffect executando - user?.id:', user?.id);
    async function fetchUserGames() {
      if (!user?.id) {
        console.log('🎮 fetchUserGames - sem user.id, saindo');
        return;
      }
      console.log('🎮 fetchUserGames - fazendo query no Supabase');
      const { data, error } = await supabase
        .from('user_games')
        .select(`*, game:games (id, name, thumbnail)`)
        .eq('user_id', user.id)
        .eq('is_deleted', false);

      if (error) {
        console.log('❌ Erro ao buscar jogos do usuário:', error);
        return;
      }

      const games = (data || []).map((row) => ({
        id: row.game_id,
        name: row.game?.name,
        image: row.game?.thumbnail,
        level: row.game_level,
        status: row.status,
        addedDate: row.addedDate || row.created_at || new Date().toISOString(),
      }));

      const gamesString = JSON.stringify(games);
      console.log('🎮 fetchUserGames - games encontrados:', games.length);
      if (lastGamesRef.current !== gamesString) {
        console.log('🎮 fetchUserGames - atualizando setUserGames pois dados mudaram');
        lastGamesRef.current = gamesString;
        setUserGames(games);
      } else {
        console.log('🎮 fetchUserGames - dados não mudaram, não atualizando');
      }
    }
    fetchUserGames();
  }, [user?.id]);

  // TODO
  // const handleBlogClick = (title: string) => {
  //   const levelUpInfo = addXP(10);
  //   if (levelUpInfo.leveledUp) {
  //     showLevelUpReward(levelUpInfo.levelsGained);
  //   }
  //   Alert.alert('XP Ganho!', `+10 XP por ler: ${title}`);
  // };

  const handleGameClick = (gameIndex: number) => {
    const game = userGames[gameIndex];
    setSelectedGameIndex(gameIndex);
    setEditLevel(game.level.toString());
    setEditStatus(game.status as keyof typeof statusMap);
    setShowEditGameModal(true);
  };

  const handleSaveGameEdit = async () => {
    if (selectedGameIndex === null || !user?.id) return;

    const level = parseInt(editLevel);
    if (!level || level < 1) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Level must be a number greater than 0.',
        position: 'bottom',
      });
      return;
    }

    if (!editStatus) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please select a status.',
        position: 'bottom',
      });
      return;
    }

    const game = userGames[selectedGameIndex];
    console.log('@@@ userGames[selectedGameIndex]:', game);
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
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to update game in the database.',
        position: 'bottom',
      });
      return;
    }

    addGame(updatedGame);
    const levelUpInfo = addXP(xpRewards.ADD_GAME) as { leveledUp: boolean; newLevel: number; levelsGained: number };
    if (levelUpInfo.leveledUp) {
      showLevelUpReward(levelUpInfo.levelsGained, levelUpInfo.newLevel);
    }

    setShowEditGameModal(false);
    Toast.show({
      type: 'success',
      text1: 'Success!',
      text2: 'Game updated successfully!',
      position: 'bottom',
    });
  };

  const handleRemoveGame = async () => {
    if (selectedGameIndex === null || !user?.id) return;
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
              .update({ is_deleted: true })
              .eq('user_id', user.id)
              .eq('game_id', game.id);
            if (error) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Failed to remove game from your list.',
                position: 'bottom',
              });
              return;
            }
            removeGame(selectedGameIndex);
            setShowEditGameModal(false);
            Toast.show({
              type: 'success',
              text1: 'Success!',
              text2: 'Game removed from your list.',
              position: 'bottom',
            });
          },
        },
      ]
    );
  };
  // Adicionar jogo: faz upsert, se já existe só reativa (is_deleted=false), sem recompensa duplicada
  const handleAddGame = async (gameId: string, initialLevel = 1, status: keyof typeof statusMap = 'Currently Playing') => {
    if (!user?.id) return;
    
    // Verifica se já existe (incluindo jogos marcados como deletados)
    const { data: existing, error: fetchError } = await supabase
      .from('user_games')
      .select('*')
      .eq('user_id', user.id)
      .eq('game_id', gameId)
      .single();
    
    if (fetchError && fetchError.code !== 'PGRST116') {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to check existing game.',
        position: 'bottom',
      });
      return;
    }
    
    if (existing) {
      // Jogo já existe (foi removido anteriormente ou está ativo)
      
      if (!existing.is_deleted) {
        // Jogo já está ativo na lista
        Toast.show({
          type: 'error',
          text1: 'Game Already Added',
          text2: 'This game is already in your list.',
          position: 'bottom',
        });
        return;
      }
      
      // Jogo estava deletado - reativar com proteção anti-downgrade
      // Impede downgrade: usar o maior nível entre o atual do banco e o informado pelo usuário
      const finalLevel = Math.max(existing.game_level, initialLevel);
      
      // Mostra aviso se houve ajuste de nível
      let warningMessage = 'Game was restored to your list.';
      if (finalLevel > initialLevel) {
        warningMessage = `Level adjusted from ${initialLevel} to ${finalLevel} to prevent XP exploit.`;
      }
      
      // Só reativa, não dá recompensa, mas precisa atualizar o Zustand/local state
      const { error: updateError } = await supabase
        .from('user_games')
        .update({ 
          is_deleted: false, 
          game_level: finalLevel, 
          status: statusMap[status] 
        })
        .eq('user_id', user.id)
        .eq('game_id', gameId);
        
      if (updateError) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to re-add game.',
          position: 'bottom',
        });
        return;
      }
      
      // Buscar nome/imagem do jogo para atualizar o Zustand
      const { data: gameData } = await supabase
        .from('games')
        .select('name, thumbnail')
        .eq('id', gameId)
        .single();
        
      addGame({
        id: gameId,
        name: gameData?.name || '',
        image: gameData?.thumbnail || '',
        level: finalLevel,
        status,
        addedDate: new Date(),
      });
      
      Toast.show({
        type: 'success',
        text1: 'Game Restored',
        text2: warningMessage,
        position: 'bottom',
      });
      return;
    }
    // Se não existe, busca nome e imagem do jogo
    const { data: gameData, error: gameFetchError } = await supabase
      .from('games')
      .select('name, thumbnail')
      .eq('id', gameId)
      .single();
    if (gameFetchError || !gameData) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to fetch game info.',
        position: 'bottom',
      });
      return;
    }
    const { name, thumbnail } = gameData;
    const { error: insertError } = await supabase
      .from('user_games')
      .insert({
        user_id: user.id,
        game_id: gameId,
        game_level: initialLevel,
        status: statusMap[status],
        is_deleted: false,
      });
    if (insertError) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to add game.',
        position: 'bottom',
      });
      return;
    }
    // Aqui pode dar recompensa normalmente
    addGame({
      id: gameId,
      name: name || '',
      image: thumbnail || '',
      level: initialLevel,
      status,
      addedDate: new Date(),
    });
    // Recompensa ao adicionar novo game
    const levelUpInfo = addXP(xpRewards.ADD_GAME) as { leveledUp: boolean; newLevel: number; levelsGained: number };
    addCoins(coinRewards.addNewGame);
    await supabase
      .from('users')
      .update({
        total_xp: (user.total_xp || 0) + xpRewards.ADD_GAME,
        total_coins: (user.total_coins || 0) + coinRewards.addNewGame,
      })
      .eq('id', user.id);
    if (levelUpInfo.leveledUp) {
      showLevelUpReward(levelUpInfo.levelsGained, levelUpInfo.newLevel);
    }
    setCoinRewardData({
      amount: coinRewards.addNewGame,
      reason: 'for adding a new game',
      title: 'Game Added!',
    });
    setShowCoinReward(true);
    Toast.show({
      type: 'success',
      text1: 'Success!',
      text2: `Game added to your list! +${xpRewards.ADD_GAME} XP, +${coinRewards.addNewGame} coins`,
      position: 'bottom',
    });
  };

  const handleLevelUp = async (gameIndex: number) => {
    if (!user?.id) return;
    
    const game = userGames[gameIndex];

    // Verificar limite diário antes de qualquer outra ação
    const canLevelUp = await canGameLevelUp(game.name);
    if (!canLevelUp) {
      Toast.show({
        type: 'warning',
        text1: 'Daily Limit Reached',
        text2: `You've reached the daily limit for ${game.name}. Try again tomorrow!`,
        position: 'bottom',
      });
      return;
    }

    // Buscar o level_max do jogo no banco
    const { data: gameData, error: gameError } = await supabase
      .from('games')
      .select('level_max')
      .eq('id', game.id)
      .single();

    if (gameError) {
      Toast.show({
        type: 'error',
        text1: 'Erro',
        text2: 'Não foi possível validar o level máximo do jogo.',
        position: 'bottom',
      });
      return;
    }

    const levelMax = gameData?.level_max;
    if (typeof levelMax === 'number' && game.level >= levelMax) {
      Toast.show({
        type: 'success',
        text1: 'The best of the best!',
        text2: `Kudos!! You reached the max level for this game !`,
        position: 'bottom',
        text2Style: { fontSize: 14 }
      });
      return;
    }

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

    // Incrementar contador de level up diário
    await incrementGameLevelUp(game.name);

    // Adiciona XP e verifica se subiu de nível
    const levelUpInfo = addXP(xpRewards.LEVEL_UP_GAME) as { leveledUp: boolean; newLevel: number; levelsGained: number };
    addCoins(coinRewards.levelUpGame);

    // Atualiza XP e moedas no banco
    if (user?.id) {
      await supabase
        .from('users')
        .update({ 
          total_xp: (user.total_xp || 0) + xpRewards.LEVEL_UP_GAME,
          total_coins: (user.total_coins || 0) + coinRewards.levelUpGame
        })
        .eq('id', user.id);

      // Se subiu de nível, atualiza também o level no banco
      if (levelUpInfo.leveledUp) {
        await supabase
          .from('users')
          .update({ level: (user.level || 0) + levelUpInfo.levelsGained })
          .eq('id', user.id);

        showLevelUpReward(levelUpInfo.levelsGained, levelUpInfo.newLevel);
      }
    }

    Toast.show({
      type: 'success',
      text1: 'Level Up!',
      text2: `${game.name} is now at level ${game.level + 1}! +${xpRewards.LEVEL_UP_GAME} XP, +${coinRewards.levelUpGame} coins`,
      position: 'bottom',
    });
  };

  // Check daily reward and first access
  useEffect(() => {
    // Daily reward usando campo customizado 'last_login_at'
    async function checkFirstAccessToday() {
      console.log('🔍 checkFirstAccessToday - Iniciando verificação');
      console.log('🔍 user?.id:', user?.id);
      console.log('🔍 globalHasCheckedDailyReward:', globalHasCheckedDailyReward);
      
      if (!user?.id || globalHasCheckedDailyReward) {
        console.log('🔍 Saindo early - sem user ou já checado');
        return;
      }
      globalHasCheckedDailyReward = true;
      console.log('🔍 Definindo globalHasCheckedDailyReward como true');

      // Busca o campo customizado do usuário
      const { data, error } = await supabase
        .from('users')
        .select('last_login_at')
        .eq('id', user.id)
        .single();
      if (error) {
        console.log('❌ Error last_login_at:', error);
        return;
      }
      
      const lastRewardAt = data?.last_login_at;
      console.log('🔍 lastRewardAt from DB:', lastRewardAt);
      
      const today = new Date();
      console.log('🔍 today:', today.toISOString());
      
      let isSameDay = false;
      if (lastRewardAt) {
        const lastRewardDate = new Date(lastRewardAt);
        console.log('🔍 lastRewardDate:', lastRewardDate.toISOString());
        isSameDay =
          lastRewardDate.getDate() === today.getDate() &&
          lastRewardDate.getMonth() === today.getMonth() &&
          lastRewardDate.getFullYear() === today.getFullYear();
      }
      console.log('🔍 isSameDay:', isSameDay);

      if (!isSameDay) {
        console.log('🎁 Aplicando daily reward!');
        
        // Salva os valores originais antes de aplicar o reward
        globalRewardCache.originalXP = user.level || 1;
        globalRewardCache.originalCoins = user.total_coins || 0;
        globalRewardCache.xpGained = xpRewards.DAILY_LOGIN;
        globalRewardCache.coinsGained = coinRewards.dailyLogin;
        
        console.log('💰 Cache do reward:', globalRewardCache);
        
        addXP(xpRewards.DAILY_LOGIN);
        addCoins(coinRewards.dailyLogin);
        globalRewardCache.hasAppliedReward = true;
        console.log('🎁 XP e Coins adicionados no Zustand');
        
        await supabase
          .from('users')
          .update({
            total_coins: (user.total_coins || 0) + coinRewards.dailyLogin,
            last_login_at: today.toISOString(),
          })
          .eq('id', user.id);
        console.log('🎁 Database atualizado');

        setCoinRewardData({
          amount: coinRewards.dailyLogin,
          reason: 'first access of the day',
          title: 'Daily Reward!',
        });
        console.log('🎁 coinRewardData configurado');

        setTimeout(() => {
          console.log('🪙 Mostrando modal de daily reward');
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
      } else {
        console.log('🔍 Same day - não aplicando reward');
      }
    }

    checkFirstAccessToday();
  }, [user?.id]);

  const showLevelUpReward = async (levelsGained: number, newLevel: number) => {
    const coinsEarned = levelsGained * coinRewards.levelUpUser;
    addCoins(coinsEarned);

    // Atualize o banco de dados
    if (user?.id) {
      await supabase
        .from('users')
        .update({ total_coins: (user.total_coins || 0) + coinsEarned })
        .eq('id', user.id);
    }

    setLevelUpData({
      newLevel: newLevel,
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

  const handleAvatarPress = () => {
    router.push('/edit-profile');
  };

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
    //handleBlogClick,
    handleGameClick,
    handleSaveGameEdit,
    handleRemoveGame,
    handleLevelUp,
    handleAvatarPress,
    handleAddGame,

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