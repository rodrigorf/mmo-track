


import { useUserStore } from '@/store/userStore';
import { supabase } from '@/supabase/supabase';
import Toast from 'react-native-toast-message';
import { Pressable, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import React from 'react';
import styles from '../styles/homeStyles';
import { useRouter } from 'expo-router';

export function LogoutButton() {
  const router = useRouter();
  const zustandLogout = useUserStore((state) => state.logout);

  const handleLogout = async () => {
    console.log('🔴 Iniciando logout...');
    console.log('🔴 Stack trace do logout:', new Error().stack);
    
    try {
      await supabase.auth.signOut();
      console.log('🔴 Supabase signOut concluído');
      
      zustandLogout();
      console.log('🔴 Zustand logout concluído');
      
      Toast.show({
        type: 'success',
        text1: 'Logout',
        text2: 'You have logged out.',
        position: 'bottom',
      });
      
      console.log('🔴 Logout concluído - o layout fará o redirecionamento');
      
      // Para APK/produção: força múltiplas estratégias de redirecionamento
      if (Platform.OS !== 'web') {
        // Estratégia agressiva para mobile
        setTimeout(() => {
          try {
            router.replace('/');
          } catch {
            router.push('/');
          }
        }, 1000);
      }
      
    } catch (error) {
      console.log('🔴 Erro no logout:', error);
    }
  };

  return (
    <Pressable
      onPress={handleLogout}
      style={styles.shareProfileButton}
      accessibilityLabel="Sair"
    >
      <Feather name="log-out" size={20} color="white" />
    </Pressable>
  );
}
