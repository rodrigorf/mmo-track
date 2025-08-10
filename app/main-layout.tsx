import React from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import TabNavigation from '@/components/TabNavigation';

export default function MainLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="home" />
        <Stack.Screen name="add-game" />
        <Stack.Screen name="news" />
        <Stack.Screen name="ranking" />
        <Stack.Screen name="achievements" />
      </Stack>
      <TabNavigation />
    </View>
  );
}
