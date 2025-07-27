import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '@/store/gameStore';
import { supabase } from '@/supabase/supabase';
import { useUserStore } from '@/store/userStore';
import { statusOptions, statusMap } from '../../config';
import Toast from 'react-native-toast-message';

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
          <Text style={styles.headerTitle}>Add new MMO</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {!selectedGame ? (
          <View style={styles.gameSelection}>
            <Text style={styles.sectionTitle}>Choose a game:</Text>
            {loadingGames ? (
              <Text>Loading games...</Text>
            ) : (
              availableGames.map((game, index) => (
                <TouchableOpacity
                  key={game.id}
                  style={styles.gameCard}
                  onPress={() => handleSelectGame(game)}
                >
                  <Image source={{ uri: game.thumbnail }} style={styles.gameImage} />
                  <View style={styles.gameInfo}>
                    <Text style={styles.gameName}>{game.name}</Text>
                    <Text style={styles.gameSubtext} numberOfLines={2}>
                      {game.summary}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
            <View style={styles.bottomSpacing} />
          </View>
        ) : (
          <>
            <View style={styles.gameForm}>
            <Text style={styles.selectedGameText}>
              You selected: {selectedGame.name}
            </Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Character Level</Text>
              <TextInput
                style={styles.input}
                value={characterLevel}
                onChangeText={setCharacterLevel}
                placeholder="Ex: 85"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Game Status</Text>
              <View style={styles.statusOptions}>
                {statusOptions.map((status) => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusOption,
                      gameStatus === status && styles.statusOptionSelected
                    ]}
                    onPress={() => setGameStatus(status)}
                  >
                    <Text style={[
                      styles.statusOptionText,
                      gameStatus === status && styles.statusOptionTextSelected
                    ]}>
                      {status}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveGame}
              >
                <Text style={styles.saveButtonText}>Save Game</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setSelectedGame(null)}
              >
                <Text style={styles.cancelButtonText}>Choose Another Game</Text>
              </TouchableOpacity>
            </View>
          </View>
            <View style={styles.bottomSpacing} />
          </>
        )}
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
  },
  backButton: {
    padding: 8,
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  gameSelection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  gameCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  gameImage: {
    width: 64,
    height: 64,
    borderRadius: 8,
    marginRight: 16,
  },
  gameInfo: {
    flex: 1,
  },
  gameName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  gameSubtext: {
    fontSize: 14,
    color: '#6b7280',
  },
  gameForm: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedGameText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8b5cf6',
    marginBottom: 24,
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#f9fafb',
  },
  statusOptions: {
    gap: 8,
  },
  statusOption: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#f9fafb',
  },
  statusOptionSelected: {
    borderColor: '#8b5cf6',
    backgroundColor: '#f3f4f6',
  },
  statusOptionText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  statusOptionTextSelected: {
    color: '#8b5cf6',
    fontWeight: '600',
  },
  buttonGroup: {
    gap: 12,
  },
  saveButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  bottomSpacing: {
    height: 32,
  },
});