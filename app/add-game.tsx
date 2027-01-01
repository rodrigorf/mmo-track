import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useHomeLogic } from './logic/_useHomeLogic';
import { statusOptions, statusMap } from '../config';
import Toast from 'react-native-toast-message';
import addGameStyles from '../styles/addGameStyles';
import { supabase } from '@/supabase/supabase';
import { sanitizeGameLevel, isValidGameLevel, formatGameLevel } from '../utils/sanitization';
import TabNavigation from '../components/TabNavigation';

export default function AddGameScreen() {
  const router = useRouter();
  const logic = useHomeLogic();
  const { handleAddGame } = logic;

  const [availableGames, setAvailableGames] = useState<{
    id: string;
    name: string;
    thumbnail?: string;
    release_year?: number;
    summary?: string;
    category?: string;
  }[]>([]);
  const [loadingGames, setLoadingGames] = useState(true);

  const [selectedGame, setSelectedGame] = useState<
    (typeof availableGames)[0] | null
  >(null);
  const [characterLevel, setCharacterLevel] = useState('');
  const [gameStatus, setGameStatus] = useState('');
  const [previousGameData, setPreviousGameData] = useState<{
    existed: boolean;
    previousLevel: number;
    isDeleted: boolean;
  } | null>(null);

  // Função para sanitizar o nível do personagem
  const handleLevelChange = (text: string) => {
    // Sanitiza o input em tempo real
    const sanitizedLevel = sanitizeGameLevel(text);
    
    // Atualiza o estado com o valor sanitizado
    setCharacterLevel(formatGameLevel(sanitizedLevel));
    
    // Validação adicional para feedback ao usuário
    if (text && !isValidGameLevel(text)) {
      Toast.show({
        type: 'warning',
        text1: 'Invalid level',
        text2: 'Please enter a number between 1 and 9999',
        position: 'bottom',
      });
    }
  };

  useEffect(() => {
    async function fetchGames() {
      setLoadingGames(true);
      const { data, error } = await supabase
        .from('games')
        .select('id, name, thumbnail, release_year, summary, category')
        .order('name', { ascending: true });
      if (!error && data) {
        setAvailableGames(data);
      }
      setLoadingGames(false);
    }
    fetchGames();
  }, []);

  const handleSelectGame = async (game: (typeof availableGames)[0]) => {
    setSelectedGame(game);
    setCharacterLevel('');
    setGameStatus('');
    
    // Verificar se o jogo já existe no histórico do usuário
    if (logic.user?.id) {
      const { data: existingGame } = await supabase
        .from('user_games')
        .select('game_level, is_deleted')
        .eq('user_id', logic.user.id)
        .eq('game_id', game.id)
        .single();
      
      if (existingGame) {
        setPreviousGameData({
          existed: true,
          previousLevel: existingGame.game_level,
          isDeleted: existingGame.is_deleted,
        });
      } else {
        setPreviousGameData({
          existed: false,
          previousLevel: 0,
          isDeleted: false,
        });
      }
    }
  };

  const handleSaveGame = async () => {
    if (!selectedGame || !characterLevel || !gameStatus) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please fill in all fields.',
        position: 'bottom',
      });
      return;
    }

    // Sanitização final antes de enviar para o banco
    const sanitizedLevel = sanitizeGameLevel(characterLevel);
    
    // Validação final
    if (!isValidGameLevel(sanitizedLevel)) {
      Toast.show({
        type: 'error',
        text1: 'Invalid level',
        text2: 'Level must be between 1 and 9999',
        position: 'bottom',
      });
      return;
    }

    // Use lógica centralizada e protegida
    await handleAddGame(selectedGame.id, sanitizedLevel, gameStatus as keyof typeof statusMap);
    router.push('/home');
  };

  return (
    <View style={addGameStyles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#8b5cf6', '#7c3aed']}
        style={addGameStyles.header}
      >
        <View style={addGameStyles.headerContent}>
          <TouchableOpacity
            style={addGameStyles.backButton}
            onPress={() => router.back()}
          >
            <Feather name="arrow-left" size={24} color="white" />
          </TouchableOpacity>
          <Text style={addGameStyles.headerTitle}>Add new MMO</Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={addGameStyles.content}
        showsVerticalScrollIndicator={false}
      >
        {!selectedGame ? (
          <View style={addGameStyles.gameSelection}>
            <Text style={addGameStyles.sectionTitle}>Choose a game:</Text>
            {loadingGames ? (
              <Text>Loading games...</Text>
            ) : (
              availableGames.map((game) => (
                <TouchableOpacity
                  key={game.id}
                  style={addGameStyles.gameCard}
                  onPress={() => handleSelectGame(game)}
                >
                  {game.thumbnail ? (
                    <Image
                      source={{ uri: game.thumbnail }}
                      style={addGameStyles.gameImage}
                    />
                  ) : (
                    <View style={[addGameStyles.gameImage, addGameStyles.gameImagePlaceholder]}>
                      <MaterialCommunityIcons name="sword-cross" size={32} color="#8b5cf6" />
                    </View>
                  )}
                  <View style={addGameStyles.gameInfo}>
                    <Text style={addGameStyles.gameName}>{game.name}</Text>
                    <Text style={addGameStyles.gameSubtext} numberOfLines={2}>
                      {game.summary}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
            <View style={addGameStyles.bottomSpacing} />
          </View>
        ) : (
          <>
            <View style={addGameStyles.gameForm}>
              <Text style={addGameStyles.selectedGameText}>
                You selected: {selectedGame.name}
              </Text>

              {/* Aviso sobre jogo previamente removido */}
              {previousGameData && previousGameData.existed && previousGameData.isDeleted && (
                <View style={{ 
                  backgroundColor: '#fff3cd', 
                  borderColor: '#ffc107', 
                  borderWidth: 1, 
                  padding: 12, 
                  borderRadius: 8, 
                  marginBottom: 16 
                }}>
                  <Text style={{ 
                    color: '#856404', 
                    fontWeight: '600', 
                    marginBottom: 4 
                  }}>
                    ⚠️ Previously Removed Game
                  </Text>
                  <Text style={{ 
                    color: '#856404', 
                    fontSize: 14 
                  }}>
                    This game was previously in your list at level {previousGameData.previousLevel}. 
                    {'\n'}If you enter a lower level, it will be automatically adjusted to prevent XP exploits.
                  </Text>
                </View>
              )}

              {previousGameData && previousGameData.existed && !previousGameData.isDeleted && (
                <View style={{ 
                  backgroundColor: '#f8d7da', 
                  borderColor: '#dc3545', 
                  borderWidth: 1, 
                  padding: 12, 
                  borderRadius: 8, 
                  marginBottom: 16 
                }}>
                  <Text style={{ 
                    color: '#721c24', 
                    fontWeight: '600' 
                  }}>
                    ❌ Game Already Added
                  </Text>
                  <Text style={{ 
                    color: '#721c24', 
                    fontSize: 14 
                  }}>
                    This game is already in your active list.
                  </Text>
                </View>
              )}

              <View style={addGameStyles.formGroup}>
                <Text style={addGameStyles.label}>Character Level</Text>
                <TextInput
                  style={addGameStyles.input}
                  value={characterLevel}
                  onChangeText={handleLevelChange}
                  placeholder="Ex: 85"
                  keyboardType="numeric"
                  maxLength={4}
                />
              </View>

              <View style={addGameStyles.formGroup}>
                <Text style={addGameStyles.label}>Game Status</Text>
                <View style={addGameStyles.statusOptions}>
                  {statusOptions.map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        addGameStyles.statusOption,
                        gameStatus === status &&
                          addGameStyles.statusOptionSelected,
                      ]}
                      onPress={() => setGameStatus(status)}
                    >
                      <Text
                        style={[
                          addGameStyles.statusOptionText,
                          gameStatus === status &&
                            addGameStyles.statusOptionTextSelected,
                        ]}
                      >
                        {status}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={addGameStyles.buttonGroup}>
                <TouchableOpacity
                  style={addGameStyles.saveButton}
                  onPress={handleSaveGame}
                >
                  <Text style={addGameStyles.saveButtonText}>Save Game</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={addGameStyles.cancelButton}
                  onPress={() => setSelectedGame(null)}
                >
                  <Text style={addGameStyles.cancelButtonText}>
                    Choose Another Game
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={addGameStyles.bottomSpacing} />
          </>
        )}
      </ScrollView>
      <TabNavigation />
    </View>
  );
}
