import React from 'react';
import { View, Text, FlatList } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import achievementStyles from '../styles/achievementStyles';
import TabNavigation from '../components/TabNavigation';

type Achievement = {
  id: number;
  title: string;
  description: string;
  achieved: boolean;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
};

const achievements: Achievement[] = [
  {
    id: 1,
    title: 'First MMO',
    description: 'Add your first MMO to your list.',
    icon: 'sword-cross',
    achieved: true,
  },
  {
    id: 2,
    title: '10-Day Streak',
    description: 'Log in to the app for 10 consecutive days.',
    icon: 'calendar-star',
    achieved: false,
  },
  {
    id: 3,
    title: '1000 XP',
    description: 'Reach 1000 experience points.',
    icon: 'star-circle',
    achieved: true,
  },
  {
    id: 4,
    title: 'Sharer',
    description: 'Share your profile with a friend.',
    icon: 'share-variant',
    achieved: false,
  },
  {
    id: 5,
    title: 'Game Hunter',
    description: 'Add 5 different MMOs.',
    icon: 'trophy',
    achieved: false,
  },
];

export default function AchievementsScreen() {
  return (
    <View style={achievementStyles.container}>
      <LinearGradient colors={['#8b5cf6', '#7c3aed']} style={achievementStyles.header}>
        <Text style={achievementStyles.headerTitle}>Achievements</Text>
      </LinearGradient>
      <FlatList
        contentContainerStyle={achievementStyles.content}
        data={achievements}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={[achievementStyles.achievementCard, !item.achieved && achievementStyles.achievementLocked]}>
            <View style={achievementStyles.iconContainer}>
              <MaterialCommunityIcons
                name={item.icon}
                size={36}
                color={item.achieved ? '#8b5cf6' : '#d1d5db'}
              />
            </View>
            <View style={achievementStyles.textContainer}>
              <Text style={[achievementStyles.achievementTitle, !item.achieved && achievementStyles.lockedText]}>{item.title}</Text>
              <Text style={[achievementStyles.achievementDesc, !item.achieved && achievementStyles.lockedText]}>{item.description}</Text>
            </View>
            {item.achieved ? (
              <Feather name="check-circle" size={24} color="#10b981" />
            ) : (
              <Feather name="lock" size={24} color="#d1d5db" />
            )}
          </View>
        )}
      />
      <TabNavigation />
    </View>
  );
}

