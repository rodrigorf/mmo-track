import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useGameStore } from '@/store/gameStore';
import { supabase } from '@/supabase/supabase';
import { useUserStore } from '@/store/userStore';
import { statusOptions, statusMap } from '../../config';
import Toast from 'react-native-toast-message';
import addGameStyles from '../../styles/addGameStyles';

export default function AddGameScreen() {
  const router = useRouter();
  const { addGame, userGames } = useGameStore();
  const { user } = useUserStore();

  const [availableGames, setAvailableGames] = useState<any[]>([]);
  const [loadingGames, setLoadingGames] = useState(true);
  
  const [selectedGame, setSelectedGame] = useState<typeof availableGames[0] | null>(null);
  const [characterLevel, setCharacterLevel] = useState('');
  const [gameStatus, setGameStatus] = useState('');

  useEffect(() => {
    async function fetchGames() {
      setLoadingGames(true);
      const { data, error } = await supabase
        .from('games')
        .select('id, name, thumbnail, release_year, summary, category');
      if (!error && data) {
        setAvailableGames(data);
      }
      setLoadingGames(false);
    }
    fetchGames();
  }, []);

  const handleSelectGame = (game: typeof availableGames[0]) => {
    setSelectedGame(game);
    setCharacterLevel('');
    setGameStatus('');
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

    const level = parseInt(characterLevel);
    if (level < 1) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Level must be greater than 0.',
        position: 'bottom',
      });
      return;
    }

    // Check if game already exists
    const existingGameIndex = userGames.findIndex(g => g.name === selectedGame.name);
    
    if (existingGameIndex !== -1) {
      Alert.alert(
        'Game already exists',
        'This game is already in your list. Do you want to update the information?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Update',
            onPress: async () => {
              addGame({
                id: selectedGame.id,
                name: selectedGame.name,
                level,
                status: statusMap[gameStatus as keyof typeof statusMap],
                image: selectedGame.image,
                addedDate: new Date(),
              });
              // Update in UserGames table
              try {
                const { error } = await supabase
                  .from('user_games')
                  .update({ game_level:level, status: statusMap[gameStatus as keyof typeof statusMap]})
                  .eq('user_id', user.id)
                  .eq('game_id', selectedGame.id);
                
                console.log("UPDATE-GAME error:", error);
                if (error) {
                  Toast.show({
                    type: 'error',
                    text1: 'Error',
                    text2: 'Failed to update the game.',
                    position: 'bottom',
                  });
                  return;
                }
                Toast.show({
                  type: 'success',
                  text1: 'Success!',
                  text2: 'Game updated successfully!',
                  position: 'bottom',
                });
                router.push('/(tabs)');
              } catch {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Failed to update game.',
                position: 'bottom',
              });
              }
            },
          },
        ]
      );
    } else {
      addGame({
        id: selectedGame.id,
        name: selectedGame.name,
        level,
        status: gameStatus,
        image: selectedGame.image,
        addedDate: new Date(),
      });

      console.log("ADD-GAME data:", {
        user_id: user.id,
        game_id: selectedGame.id,
        level,
        status: gameStatus,
      });

      // Insert into UserGames table
      const statusKey = gameStatus as keyof typeof statusMap;
      const { error } = await supabase
        .from('user_games')
        .insert([
          {
            user_id: user.id,
            game_id: selectedGame.id,
            game_level: level,
            status: statusMap[statusKey],
          },
        ]);

      if (error) {
        console.log('Erro ao inserir em UserGames:', error); 
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to add game to your list.',
          position: 'bottom',
        });
        return;
      }

      Toast.show({
        type: 'success',
        text1: 'Game added!',
        text2: 'Você ganhou +15 XP e +10 Gold Coin!',
        position: 'bottom',
      });

      router.push('/(tabs)');
    }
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

      <ScrollView style={addGameStyles.content} showsVerticalScrollIndicator={false}>
        {!selectedGame ? (
          <View style={addGameStyles.gameSelection}>
            <Text style={addGameStyles.sectionTitle}>Choose a game:</Text>
            {loadingGames ? (
              <Text>Loading games...</Text>
            ) : (
              availableGames.map((game, index) => (
                <TouchableOpacity
                  key={game.id}
                  style={addGameStyles.gameCard}
                  onPress={() => handleSelectGame(game)}
                >
                  <Image source={{ uri: game.thumbnail }} style={addGameStyles.gameImage} />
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

            <View style={addGameStyles.formGroup}>
              <Text style={addGameStyles.label}>Character Level</Text>
              <TextInput
                style={addGameStyles.input}
                value={characterLevel}
                onChangeText={setCharacterLevel}
                placeholder="Ex: 85"
                keyboardType="numeric"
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
                      gameStatus === status && addGameStyles.statusOptionSelected
                    ]}
                    onPress={() => setGameStatus(status)}
                  >
                    <Text style={[
                      addGameStyles.statusOptionText,
                      gameStatus === status && addGameStyles.statusOptionTextSelected
                    ]}>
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
                <Text style={addGameStyles.cancelButtonText}>Choose Another Game</Text>
              </TouchableOpacity>
            </View>
          </View>
            <View style={addGameStyles.bottomSpacing} />
          </>
        )}
      </ScrollView>
    </View>
  );
}