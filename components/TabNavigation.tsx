import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, usePathname } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface TabItem {
  name: string;
  route: string;
  title: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}

const tabs: TabItem[] = [
  { name: 'home', route: '/home', title: 'Home', icon: 'home' },
  { name: 'add-game', route: '/add-game', title: 'Add', icon: 'plus' },
  { name: 'news', route: '/news', title: 'News', icon: 'newspaper' },
  { name: 'ranking', route: '/ranking', title: 'Ranking', icon: 'podium' },
  // { name: 'achievements', route: '/achievements', title: 'Achievements', icon: 'trophy' },
];

export default function TabNavigation() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();

  const handleTabPress = (route: string) => {
    router.push(route as '/home' | '/add-game' | '/news' | '/ranking');
  };

  const isActive = (route: string) => pathname === route;

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: 'white',
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        paddingBottom: 2 + insets.bottom,
        paddingTop: 4,
        height: 64 + insets.bottom,
        justifyContent: 'space-around',
        alignItems: 'center',
      }}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.name}
          onPress={() => handleTabPress(tab.route)}
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 8,
          }}>
          <MaterialCommunityIcons
            name={tab.icon}
            size={24}
            color={isActive(tab.route) ? '#8b5cf6' : '#9ca3af'}
          />
          <Text
            style={{
              fontSize: 12,
              fontWeight: '600',
              color: isActive(tab.route) ? '#8b5cf6' : '#9ca3af',
              marginTop: 2,
            }}>
            {tab.title}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}